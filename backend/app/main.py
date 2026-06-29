import os
import shutil
import uuid
from datetime import datetime
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Query, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import Optional, List

from app.services.ai_service import analyze_fabric_image
import app.db as db

app = FastAPI(title="ThreadCounty API", version="1.0.0")

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For local development / testing, allow all origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Base directories
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATIC_DIR = os.path.join(BASE_DIR, "static")
UPLOADS_DIR = os.path.join(STATIC_DIR, "uploads")
os.makedirs(UPLOADS_DIR, exist_ok=True)

# Mount Static uploads folder
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

# Request Models
class AnalyzeRequest(BaseModel):
    upload_id: str
    user_id: Optional[str] = None

# HELPER: Get IP Address or user details for logs
# In real prod, retrieve from request headers; here we mock it
MOCK_IP = "127.0.0.1"

# REDIRECT / HEALTH ROUTE
@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "ThreadCounty AI Textile Engine",
        "supabase_fallback": not db.USE_SUPABASE,
        "timestamp": datetime.utcnow().isoformat()
    }

# POST /upload
@app.post("/upload")
@app.post("/api/upload")
async def upload_fabric(
    file: UploadFile = File(...),
    user_id: Optional[str] = Form(None)
):
    try:
        # Create unique file name
        file_ext = os.path.splitext(file.filename)[1]
        if file_ext.lower() not in ['.png', '.jpg', '.jpeg']:
            raise HTTPException(status_code=400, detail="Unsupported file format. Use PNG, JPG, or JPEG.")
            
        unique_filename = f"{uuid.uuid4()}{file_ext}"
        file_path = os.path.join(UPLOADS_DIR, unique_filename)
        
        # Save file locally
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Get file size
        file_size = os.path.getsize(file_path)
        
        # Compute storage path URL
        # For local, serve via static files endpoint. In production, this can point to Supabase Storage.
        # We construct relative path for portability and absolute URL where necessary
        storage_path = f"/static/uploads/{unique_filename}"
        
        # Save upload record to DB
        upload_record = db.create_upload(
            user_id=user_id,
            file_name=file.filename,
            file_size=file_size,
            storage_path=storage_path
        )
        
        # Write Activity log
        db.save_activity_log(
            user_id=user_id,
            action="upload_fabric",
            details={"file_name": file.filename, "upload_id": upload_record["id"]}
        )
        
        return {
            "success": True,
            "upload_id": upload_record["id"],
            "file_name": upload_record["file_name"],
            "storage_path": storage_path,
            "status": "pending"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

# POST /analyze
@app.post("/analyze")
@app.post("/api/analyze")
async def analyze_fabric(request: AnalyzeRequest):
    try:
        # 1. Fetch upload record
        upload_record = db.get_analysis(request.upload_id)
        if not upload_record:
            raise HTTPException(status_code=404, detail="Upload file record not found")
            
        # 2. Get local filepath
        relative_path = upload_record["storage_path"]
        # Convert relative URL like '/static/uploads/file.png' to local path
        filename = relative_path.split("/")[-1]
        local_filepath = os.path.join(UPLOADS_DIR, filename)
        
        if not os.path.exists(local_filepath):
            raise HTTPException(status_code=404, detail="Physical image file not found on disk")
            
        # 3. Mark status as processing
        db.update_upload_status(request.upload_id, "processing")
        
        # 4. Trigger Computer Vision Textile Analysis
        analysis_data = analyze_fabric_image(local_filepath)
        
        # 5. Save results to Database
        db.save_analysis_results(request.upload_id, analysis_data)
        
        # 6. Log Activity
        db.save_activity_log(
            user_id=request.user_id,
            action="analyze_fabric",
            details={
                "upload_id": request.upload_id,
                "fabric": analysis_data["fabric"],
                "quality": analysis_data["quality_score"],
                "defects_count": len(analysis_data["defects"])
            }
        )
        
        # Fetch and return complete record
        return db.get_analysis(request.upload_id)
        
    except Exception as e:
        db.update_upload_status(request.upload_id, "failed")
        raise HTTPException(status_code=500, detail=f"Fabric analysis failed: {str(e)}")

# GET /history
@app.get("/history")
@app.get("/api/history")
def get_analysis_history(
    user_id: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    search: str = Query("")
):
    try:
        data, total = db.get_history(user_id=user_id, page=page, limit=limit, search=search)
        return {
            "success": True,
            "data": data,
            "total": total,
            "page": page,
            "limit": limit
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# GET /history/{id}
@app.get("/history/{id}")
@app.get("/api/history/{id}")
def get_analysis_by_id(id: str):
    try:
        analysis = db.get_analysis(id)
        if not analysis:
            raise HTTPException(status_code=404, detail="Analysis record not found")
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# DELETE /history/{id}
@app.delete("/history/{id}")
@app.delete("/api/history/{id}")
def delete_history(id: str, user_id: Optional[str] = Query(None)):
    try:
        # Get upload record to locate file
        upload = db.get_analysis(id)
        if not upload:
            raise HTTPException(status_code=404, detail="Record not found")
            
        success = db.delete_history_item(id, user_id)
        if not success:
            raise HTTPException(status_code=403, detail="Unauthorized to delete or item missing")
            
        # Attempt to delete file from disk
        filename = upload["storage_path"].split("/")[-1]
        local_filepath = os.path.join(UPLOADS_DIR, filename)
        if os.path.exists(local_filepath):
            os.remove(local_filepath)
            
        db.save_activity_log(
            user_id=user_id,
            action="delete_history",
            details={"upload_id": id, "file_name": upload["file_name"]}
        )
        
        return {"success": True, "message": "History item and source file deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# GET /dashboard
@app.get("/dashboard")
@app.get("/api/dashboard")
def get_dashboard(user_id: Optional[str] = Query(None)):
    try:
        return db.get_dashboard_stats(user_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# GET /stats (Admin Panel stats)
@app.get("/stats")
@app.get("/api/stats")
def get_system_stats():
    try:
        return db.get_admin_stats()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
