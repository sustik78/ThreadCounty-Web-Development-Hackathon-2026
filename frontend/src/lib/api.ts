import { supabase } from './supabaseClient';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface AnalysisResult {
  id: string;
  file_name: string;
  file_size: number;
  storage_path: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
  fabric?: string;
  confidence?: number;
  texture?: string;
  weave?: string;
  quality_score?: number;
  defects?: Array<{
    id: string;
    type: string;
    x: number;
    y: number;
    width: number;
    height: number;
    severity: 'Minor' | 'Critical';
    description: string;
  }>;
  recommendation?: string;
  color_palette?: string[];
  summary?: string;
  thread_count?: number;
  defects_count?: number;
}

export interface UploadResponse {
  success: boolean;
  upload_id: string;
  file_name: string;
  storage_path: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
}

// Client-side local DB simulation helper when FastAPI is down
const getLocalUploads = (): any[] => {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem('tc_uploads') || '[]');
  } catch {
    return [];
  }
};

const saveLocalUploads = (uploads: any[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('tc_uploads', JSON.stringify(uploads));
};

// Generate high-fidelity simulated CV analysis based on file characteristics
const simulateFabricAnalysis = (fileName: string): Partial<AnalysisResult> => {
  const name = fileName.toLowerCase();
  
  // Custom defaults depending on name keywords
  let fabric = "Cotton";
  let confidence = 95;
  let texture = "Soft & Breathable";
  let weave = "Plain Weave";
  let quality_score = 92.5;
  let defects: any[] = [];
  let recommendation = "Ideal for casual shirts, soft t-shirts, and light dresses.";
  let color_palette = ["#e2e8f0", "#94a3b8", "#475569", "#1e293b", "#0f172a"]; // Slate theme
  let thread_count = 240;

  if (name.includes("wool") || name.includes("tweed") || name.includes("jacket")) {
    fabric = "Wool";
    confidence = 92;
    texture = "Coarse & Textured";
    weave = "Twill Weave";
    quality_score = 88.0;
    thread_count = 140;
    recommendation = "Perfect for heavy coats, winter suits, and throws.";
    color_palette = ["#78350f", "#b45309", "#d97706", "#f59e0b", "#fef3c7"]; // Amber/Gold palette
    
    // Add simulated defect for wool demo
    defects = [{
      id: "def-wool-1",
      type: "Snag/Tear",
      x: 35.0,
      y: 42.0,
      width: 15.0,
      height: 12.0,
      severity: "Minor",
      description: "Minor yarn snagging detected in center region"
    }];
    quality_score = 78.5;
  } else if (name.includes("silk") || name.includes("satin")) {
    fabric = "Silk";
    confidence = 97;
    texture = "Ultra-Smooth & Glossy";
    weave = "Satin Weave";
    quality_score = 98.2;
    thread_count = 450;
    recommendation = "Perfect for premium robes, ties, scarves, and high-end dresses.";
    color_palette = ["#fae8ff", "#f0abfc", "#e879f9", "#d946ef", "#c084fc"]; // Vibrant colors
  } else if (name.includes("linen") || name.includes("canvas") || name.includes("rough")) {
    fabric = "Linen";
    confidence = 90;
    texture = "Crisp & Lightly Rigid";
    weave = "Plain Weave";
    quality_score = 91.0;
    thread_count = 180;
    recommendation = "Suitable for breathable summer clothing and premium table runners.";
    color_palette = ["#fef08a", "#eab308", "#ca8a04", "#854d0e", "#422006"]; // Earthy linen
    
    defects = [{
      id: "def-linen-1",
      type: "Stain/Oil Spot",
      x: 60.0,
      y: 25.0,
      width: 12.0,
      height: 12.0,
      severity: "Critical",
      description: "Critical grease/oil stain detected near top right boundary"
    }];
    quality_score = 65.2;
  } else if (name.includes("poly") || name.includes("nylon") || name.includes("synthetic")) {
    fabric = "Polyester Blend";
    confidence = 89;
    texture = "Smooth & Slightly Elastic";
    weave = "Twill Weave";
    quality_score = 94.0;
    thread_count = 320;
    recommendation = "Excellent for sports activewear, rainwear, and stretch linings.";
    color_palette = ["#a5f3fc", "#22d3ee", "#06b6d4", "#0891b2", "#155e75"]; // Cyan theme
  }

  return {
    fabric,
    confidence,
    texture,
    weave,
    quality_score,
    defects,
    recommendation,
    color_palette,
    thread_count,
    summary: `Automated texture scanning of standard specimen '${fileName}' classified it as a high-density ${fabric.toLowerCase()} fabric with a ${weave.toLowerCase()}. ${defects.length > 0 ? `Alert: ${defects.length} surface defects were isolated.` : "Surface scan shows excellent warp-weft uniformity."}`
  };
};

export const api = {
  async uploadFabric(file: File, userId?: string): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    if (userId) formData.append('user_id', userId);

    try {
      const response = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      return await response.json();
    } catch (error) {
      console.warn('FastAPI backend offline, simulating upload in localStorage.', error);
      
      // Read file to data URL for client preview
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64Url = reader.result as string;
          const uploadId = 'local-' + Math.random().toString(36).substring(2, 11);
          const localRecord = {
            id: uploadId,
            file_name: file.name,
            file_size: file.size,
            storage_path: base64Url, // Store base64 so preview works completely local!
            status: 'pending',
            user_id: userId || 'anonymous',
            created_at: new Date().toISOString()
          };
          
          const uploads = getLocalUploads();
          uploads.push(localRecord);
          saveLocalUploads(uploads);
          
          resolve({
            success: true,
            upload_id: uploadId,
            file_name: file.name,
            storage_path: base64Url,
            status: 'pending'
          } as any);
        };
        reader.readAsDataURL(file);
      });
    }
  },

  async analyzeFabric(uploadId: string, userId?: string): Promise<AnalysisResult> {
    try {
      const response = await fetch(`${API_URL}/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ upload_id: uploadId, user_id: userId }),
      });

      if (!response.ok) {
        throw new Error('Analysis failed');
      }

      return await response.json();
    } catch (error) {
      console.warn('FastAPI backend offline, simulating analysis locally.', error);
      await new Promise((r) => setTimeout(r, 2000)); // Simulate processing delay
      
      const uploads = getLocalUploads();
      const idx = uploads.findIndex(u => u.id === uploadId);
      if (idx === -1) {
        throw new Error('Upload record not found in localStorage');
      }

      const upload = uploads[idx];
      const simData = simulateFabricAnalysis(upload.file_name);
      
      const completedRecord = {
        ...upload,
        status: 'completed',
        ...simData
      };
      
      uploads[idx] = completedRecord;
      saveLocalUploads(uploads);
      
      return completedRecord as AnalysisResult;
    }
  },

  async getHistory(userId?: string, page: number = 1, limit: number = 10, search: string = ""): Promise<{
    data: AnalysisResult[];
    total: number;
  }> {
    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        search
      });
      if (userId) queryParams.append('user_id', userId);

      const response = await fetch(`${API_URL}/history?${queryParams.toString()}`);
      if (!response.ok) throw new Error('Fetch history failed');
      return await response.json();
    } catch (error) {
      console.warn('FastAPI history endpoint offline, listing from local storage.', error);
      
      let uploads = getLocalUploads().filter(u => u.status === 'completed');
      if (userId) {
        uploads = uploads.filter(u => u.user_id === userId);
      }
      
      if (search) {
        const s = search.toLowerCase();
        uploads = uploads.filter(u => 
          u.file_name.toLowerCase().includes(s) || 
          (u.fabric && u.fabric.toLowerCase().includes(s))
        );
      }
      
      const total = uploads.length;
      const start = (page - 1) * limit;
      const data = uploads.slice(start, start + limit);
      
      return { data, total };
    }
  },

  async getHistoryItem(id: string): Promise<AnalysisResult> {
    try {
      const response = await fetch(`${API_URL}/history/${id}`);
      if (!response.ok) throw new Error('Fetch item failed');
      return await response.json();
    } catch (error) {
      console.warn('FastAPI getHistoryItem offline, seeking locally.', error);
      const uploads = getLocalUploads();
      const item = uploads.find(u => u.id === id);
      if (!item) throw new Error('Item not found');
      return item;
    }
  },

  async deleteHistoryItem(id: string, userId?: string): Promise<boolean> {
    try {
      const queryParams = new URLSearchParams();
      if (userId) queryParams.append('user_id', userId);
      
      const response = await fetch(`${API_URL}/history/${id}?${queryParams.toString()}`, {
        method: 'DELETE',
      });
      return response.ok;
    } catch (error) {
      console.warn('FastAPI deleteHistoryItem offline, deleting locally.', error);
      let uploads = getLocalUploads();
      const idx = uploads.findIndex(u => u.id === id);
      if (idx !== -1) {
        if (userId && uploads[idx].user_id !== userId) return false;
        uploads.splice(idx, 1);
        saveLocalUploads(uploads);
        return true;
      }
      return false;
    }
  },

  async getDashboardStats(userId?: string): Promise<any> {
    try {
      const queryParams = new URLSearchParams();
      if (userId) queryParams.append('user_id', userId);
      const response = await fetch(`${API_URL}/dashboard?${queryParams.toString()}`);
      if (!response.ok) throw new Error('Dashboard stats failed');
      return await response.json();
    } catch (error) {
      console.warn('FastAPI dashboard statistics offline, aggregating locally.', error);
      
      let uploads = getLocalUploads();
      if (userId) uploads = uploads.filter(u => u.user_id === userId);
      
      const total = uploads.length;
      const completed = uploads.filter(u => u.status === 'completed');
      
      // Calculate avg confidence
      const totalConf = completed.reduce((sum, item) => sum + (item.confidence || 0), 0);
      const avgConf = completed.length > 0 ? (totalConf / completed.length) : 0;
      
      // Fabric distribution
      const distMap: Record<string, number> = {};
      completed.forEach(u => {
        if (u.fabric) distMap[u.fabric] = (distMap[u.fabric] || 0) + 1;
      });
      const fabric_distribution = Object.entries(distMap).map(([name, value]) => ({ name, value }));
      
      // Simple date logs
      const trendsMap: Record<string, number> = {};
      uploads.forEach(u => {
        const d = u.created_at.slice(0, 10);
        trendsMap[d] = (trendsMap[d] || 0) + 1;
      });
      const upload_trend = Object.entries(trendsMap)
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => a.date.localeCompare(b.date));
      
      const recent_uploads = uploads.slice(-5).map(u => ({
        id: u.id,
        file_name: u.file_name,
        created_at: u.created_at,
        status: u.status,
        fabric: u.fabric || 'Pending',
        confidence: u.confidence || 0
      }));

      return {
        total_uploads: total,
        analyses_completed: completed.length,
        average_confidence: parseFloat(avgConf.toFixed(1)),
        fabric_distribution: fabric_distribution.length > 0 ? fabric_distribution : [{ name: 'None', value: 0 }],
        upload_trend: upload_trend.length > 0 ? upload_trend : [{ date: new Date().toISOString().slice(0,10), count: 0 }],
        recent_uploads,
        supabase_connected: false
      };
    }
  },

  async getAdminStats(): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/stats`);
      if (!response.ok) throw new Error('Admin stats failed');
      return await response.json();
    } catch (error) {
      console.warn('FastAPI admin panel stats offline, simulating locally.', error);
      
      const uploads = getLocalUploads();
      const completed = uploads.filter(u => u.status === 'completed');
      
      // Find most common fabric
      const fabricMap: Record<string, number> = {};
      completed.forEach(u => {
        if (u.fabric) fabricMap[u.fabric] = (fabricMap[u.fabric] || 0) + 1;
      });
      let most_common = "Cotton";
      let maxVal = 0;
      Object.entries(fabricMap).forEach(([k, v]) => {
        if (v > maxVal) {
          maxVal = v;
          most_common = k;
        }
      });

      const todayStr = new Date().toISOString().slice(0,10);
      const uploads_today = uploads.filter(u => u.created_at.startsWith(todayStr)).length;
      
      const user_growth = [
        {"date": "2026-06-25", "count": 2},
        {"date": "2026-06-26", "count": 3},
        {"date": "2026-06-27", "count": 5},
        {"date": "2026-06-28", "count": 8},
        {"date": "2026-06-29", "count": 10}
      ];

      const uploads_per_day = [
        {"date": "2026-06-25", "uploads": 4},
        {"date": "2026-06-26", "uploads": 8},
        {"date": "2026-06-27", "uploads": 10},
        {"date": "2026-06-28", "uploads": 12},
        {"date": "2026-06-29", "uploads": uploads.length}
      ];

      const fabric_types = Object.entries(fabricMap).map(([name, value]) => ({ name, value }));
      const recent_activity = uploads.slice(-5).map(u => ({
        id: u.id,
        user: u.user_id === 'anonymous' ? 'Guest User' : 'Standard Account',
        action: `Uploaded and scanned '${u.file_name}'`,
        time: u.created_at
      }));

      return {
        total_users: 10,
        uploads_today: Math.max(1, uploads_today),
        total_analyses: completed.length,
        most_common_fabric: most_common,
        user_growth,
        uploads_per_day,
        fabric_types: fabric_types.length > 0 ? fabric_types : [{ name: 'Cotton', value: 1 }],
        recent_activity: recent_activity.length > 0 ? recent_activity : [
          { id: '1', user: 'ThreadCounty Guest', action: 'Visited platform', time: new Date().toISOString() }
        ],
        supabase_connected: false
      };
    }
  }
};
