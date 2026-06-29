# ThreadCounty - AI Textile Technology Platform

ThreadCounty is a production-ready, full-stack, AI-powered quality assessment and thread counting platform designed for textile manufacturers, weave testers, and compliance auditors. Using advanced computer vision processing pipelines (OpenCV, NumPy, Pillow) paired with a responsive Next.js 15 dashboard interface, users can calculate thread density (TPI), identify weave patterns, extract batch color palettes, and segment structural fabric blemishes in seconds.

---

## Key Features

- 🔬 **Optical Fabric Scanning**: Upload close-up shots of fabrics to execute computer vision analysis.
- 🎚️ **Interactive Defect Overlays**: Project bounding box coordinate outlines directly over specimen scans.
- 🎨 **Dynamic Color Palettes**: Extract dominant color codes (with one-click clipboard copying).
- 📈 **SaaS Operator Dashboard**: Track specimen upload volumes, completed analyses, average confidence rates, and distribution ratios.
- 🛡️ **System Admin panel**: Site-wide monitor displaying total active users, system traffic trends, and operational activity ledgers.
- 💾 **Dual-Mode Hybrid Database**: Seamlessly runs via **Supabase Database, Auth, and Storage** if credentials are set, and falls back to a browser `localStorage` + backend JSON DB (`local_db.json`) if offline.
- 📲 **PWA Support**: Responsive, standalone mobile layout configurations with web manifest settings.
- 🖨️ **Compliance PDF Reports**: Formatted print sheets containing textile specs, defect scores, and signature blocks.
- 📊 **CSV Data Exports**: Download aggregated specimen databases and audit logs for external spreadsheet tooling.

---

## Technology Stack

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Library**: React 19
- **Style Engine**: Tailwind CSS (Tailwind v4 theme configurations)
- **Animations**: Framer Motion
- **Chart Visualizations**: Recharts
- **Icon Library**: Lucide Icons
- **Auth & Storage SDK**: Supabase JavaScript Client

### Backend
- **Framework**: Python FastAPI
- **Image Processing**: OpenCV (headless), NumPy, Pillow (PIL)
- **Server Runner**: Uvicorn
- **DB Client**: Supabase Python Client

### Database
- **Engine**: PostgreSQL (deployed via Supabase)
- **Metadata Tables**: profiles, uploads, analysis_results, activity_logs

---

## Directory Structure

```
threadcounty/
├── frontend/                 # Next.js 15 application
│   ├── src/
│   │   ├── app/              # App router pages (auth, dashboard, history, results, admin)
│   │   ├── components/       # Shared UI (Sidebar navigation, Toast notification context)
│   │   └── lib/              # Client SDK hooks & Mock APIs (supabaseClient, api)
│   ├── public/               # Static PWA assets and manifest
│   ├── package.json
│   └── tsconfig.json
├── backend/                  # FastAPI Python microservice
│   ├── app/
│   │   ├── services/
│   │   │   └── ai_service.py # Computer Vision fabric processing module
│   │   ├── main.py           # FastAPI endpoints and route handlers
│   │   └── db.py             # Dual-mode Supabase and JSON fallback interface
│   ├── requirements.txt
│   └── Dockerfile
├── supabase/
│   └── migrations/           # PostgreSQL migration SQL files
├── docker-compose.yml        # Orchestration compose configurations
└── README.md
```

---

## Installation & Setup

### Option 1: Docker Compose (Quickstart)
To spin up both the Next.js frontend (`http://localhost:3000`) and Python backend (`http://localhost:8000`) concurrently in Docker containers, run:
```bash
docker-compose up --build
```

### Option 2: Local Manual Setup

#### 1. Database Setup (Supabase)
Create a Supabase project and execute the migrations script located in `supabase/migrations/001_schema.sql` inside the Supabase SQL editor. This sets up the tables (`profiles`, `uploads`, `analysis_results`, `activity_logs`), row-level security policy parameters, and triggers.

#### 2. Backend Installation (Python FastAPI)
1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create a `.env` file in the `backend/` root directory:
   ```env
   PORT=8000
   HOST=127.0.0.1
   SUPABASE_URL=your-supabase-url
   SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
   ```
   *Note: Leave Supabase keys empty to run the backend in Local JSON DB mode.*
5. Run the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload
   ```

#### 3. Frontend Installation (Next.js)
1. Navigate to the `frontend/` directory:
   ```bash
   cd ../frontend
   ```
2. Install npm packages:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Create a `.env.local` file in the `frontend/` root:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
   *Note: Leave Supabase keys empty to run the frontend in client-side localStorage simulation mode.*
4. Start the Next.js dev server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your web browser.

---

## API Specifications

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/upload` | Save uploaded fabric specimen file, returns `upload_id` and url path. |
| `POST` | `/analyze` | Coordinates edge frequency and fault mapping scans, writes results. |
| `GET` | `/history` | Fetch paginated past scans list (supports search query strings). |
| `GET` | `/history/{id}` | Retrieve individual inspection details. |
| `DELETE`| `/history/{id}` | Delete history record and associated static file. |
| `GET` | `/dashboard` | Aggregate dashboard widgets and charts (Recharts telemetry). |
| `GET` | `/stats` | Feeds administrator site trends and ledger logs. |

---

## Quick Testing Credentials
When running in Mock Fallback mode (out-of-the-box), you can log in instantly inside the authentication deck using the following mock credentials:
- **Admin Role**:
  - Email: `admin@threadcounty.com`
  - Password: `password123` (or any string)
- **Standard Operator Role**:
  - Email: `demo@threadcounty.com`
  - Password: `password123` (or any string)

---

## License
Distributed under the MIT License. See `LICENSE` for more information.
