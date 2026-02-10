"""
Clean-Sweep Backend API
FastAPI backend for municipal waste management system
"""
from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
import sqlite3
import base64
import os
import uuid

# Initialize FastAPI app
app = FastAPI(title="Clean-Sweep API", version="1.0.0")

# CORS Configuration - Allow frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:4173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
        "http://127.0.0.1:4173",
        "*"  # Allow all origins in development
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database setup
# Use /tmp for Vercel (ephemeral) or local file for development
import tempfile
DATABASE = os.path.join(tempfile.gettempdir(), "cleansweep.db") if os.environ.get("VERCEL") else "cleansweep.db"
UPLOAD_DIR = os.path.join(tempfile.gettempdir(), "uploads") if os.environ.get("VERCEL") else "uploads"

def init_db():
    """Initialize SQLite database with required tables"""
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    
    # Users table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            role TEXT NOT NULL,
            points INTEGER DEFAULT 0,
            reports_count INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    # Reports table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tracking_id TEXT UNIQUE NOT NULL,
            user_id INTEGER,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            location TEXT NOT NULL,
            description TEXT,
            image_url TEXT,
            status TEXT DEFAULT 'Under Review',
            step INTEGER DEFAULT 2,
            priority INTEGER DEFAULT 50,
            priority_label TEXT DEFAULT 'Medium',
            votes INTEGER DEFAULT 0,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            assigned_worker_id INTEGER,
            resolved_at TIMESTAMP,
            completion_image TEXT,
            completion_latitude REAL,
            completion_longitude REAL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    """)
    
    # Migration: Add updated_at column if it doesn't exist
    try:
        cursor.execute("SELECT updated_at FROM reports LIMIT 1")
    except sqlite3.OperationalError:
        print("⚙️  Adding updated_at column to reports table...")
        cursor.execute("ALTER TABLE reports ADD COLUMN updated_at TIMESTAMP")
        cursor.execute("UPDATE reports SET updated_at = CURRENT_TIMESTAMP")
        conn.commit()
        print("✅ Migration complete!")
    
    # Migration: Add completion fields if they don't exist
    try:
        cursor.execute("SELECT completion_image FROM reports LIMIT 1")
    except sqlite3.OperationalError:
        print("⚙️  Adding completion fields to reports table...")
        cursor.execute("ALTER TABLE reports ADD COLUMN completion_image TEXT")
        cursor.execute("ALTER TABLE reports ADD COLUMN completion_latitude REAL")
        cursor.execute("ALTER TABLE reports ADD COLUMN completion_longitude REAL")
        conn.commit()
        print("✅ Completion fields added!")
    
    # Comments table for community feedback
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            report_id INTEGER NOT NULL,
            user_id INTEGER NOT NULL,
            content TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (report_id) REFERENCES reports(id),
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    """)
    
    # Workers table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS workers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            specialization TEXT,
            available BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    conn.commit()
    conn.close()
    print("✅ Database initialized successfully")

# Initialize database on startup
init_db()

# ==================== PYDANTIC MODELS ====================

class UserLogin(BaseModel):
    role: str  # 'user' or 'official'

class UserCreate(BaseModel):
    username: str
    email: str
    role: str = "user"

class ReportCreate(BaseModel):
    title: str
    category: str
    location: str
    description: Optional[str] = None
    image_url: Optional[str] = None

class ReportUpdate(BaseModel):
    status: Optional[str] = None
    step: Optional[int] = None
    assigned_worker_id: Optional[int] = None
    priority: Optional[int] = None
    votes: Optional[int] = None
    completion_image: Optional[str] = None
    completion_latitude: Optional[float] = None
    completion_longitude: Optional[float] = None

class CommentCreate(BaseModel):
    report_id: int
    user_id: int
    content: str

# ==================== HELPER FUNCTIONS ====================

def generate_tracking_id():
    """Generate unique tracking ID in format CS-YYYYMMDD-XXXX"""
    date_str = datetime.now().strftime("%Y%m%d")
    random_num = str(uuid.uuid4().int)[:4]
    return f"CS-{date_str}-{random_num}"

def calculate_priority(category: str, timestamp: datetime) -> tuple:
    """Calculate priority score and label based on category and time"""
    priority = 50
    
    # Category weights
    category_weights = {
        "Hazardous Waste": 30,
        "Illegal Dumping": 25,
        "Overflowing Bin": 20,
        "Waste Overflow": 15,
        "Litter": 10,
        "Other": 10
    }
    
    priority += category_weights.get(category, 10)
    
    # Time urgency (up to 20 points)
    hours_ago = (datetime.now() - timestamp).total_seconds() / 3600
    priority += min(int(hours_ago * 2), 20)
    
    # Determine priority label
    if priority >= 85:
        priority_label = "Critical"
    elif priority >= 70:
        priority_label = "High"
    elif priority >= 50:
        priority_label = "Medium"
    else:
        priority_label = "Low"
    
    return int(priority), priority_label

# ==================== API ENDPOINTS ====================

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "online",
        "service": "Clean-Sweep API",
        "version": "1.0.0",
        "message": "Backend is running successfully! 🚀"
    }

@app.get("/api/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "database": "connected",
        "timestamp": datetime.now().isoformat()
    }

# ==================== AUTH ENDPOINTS ====================

@app.post("/api/login")
async def login(login_data: UserLogin):
    """
    Simple login endpoint (demo mode)
    In production, implement proper authentication
    """
    return {
        "success": True,
        "role": login_data.role,
        "message": f"Logged in as {login_data.role}"
    }

@app.post("/api/users")
async def create_user(user: UserCreate):
    """Create a new user"""
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    
    try:
        cursor.execute("""
            INSERT INTO users (username, email, role)
            VALUES (?, ?, ?)
        """, (user.username, user.email, user.role))
        
        conn.commit()
        user_id = cursor.lastrowid
        
        conn.close()
        return {"success": True, "user_id": user_id, "message": "User created successfully"}
    
    except sqlite3.IntegrityError:
        conn.close()
        raise HTTPException(status_code=400, detail="Username or email already exists")

# ==================== REPORTS ENDPOINTS ====================

@app.post("/api/reports")
async def create_report(report: ReportCreate):
    """
    Create a new waste report
    Matches frontend ReportScreen submission
    """
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    
    # Generate tracking ID
    tracking_id = generate_tracking_id()
    
    # Calculate priority
    timestamp = datetime.now()
    priority, priority_label = calculate_priority(report.category, timestamp)
    
    # Insert report
    cursor.execute("""
        INSERT INTO reports (
            tracking_id, title, category, location, description, 
            image_url, status, step, priority, priority_label, timestamp
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        tracking_id, report.title, report.category, report.location,
        report.description, report.image_url, 'Under Review', 2,
        priority, priority_label, timestamp
    ))
    
    conn.commit()
    report_id = cursor.lastrowid
    conn.close()
    
    return {
        "success": True,
        "report_id": report_id,
        "tracking_id": tracking_id,
        "status": "Under Review",
        "step": 2,
        "message": "Report submitted successfully"
    }

@app.get("/api/reports")
async def get_reports(
    status: Optional[str] = None,
    user_id: Optional[int] = None,
    limit: int = 100
):
    """
    Get all reports with optional filtering
    Used by Officials Dashboard and User Dashboard
    """
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    
    query = "SELECT * FROM reports"
    conditions = []
    params = []
    
    if status:
        conditions.append("status = ?")
        params.append(status)
    
    if user_id:
        conditions.append("user_id = ?")
        params.append(user_id)
    
    if conditions:
        query += " WHERE " + " AND ".join(conditions)
    
    query += " ORDER BY priority DESC, timestamp DESC LIMIT ?"
    params.append(limit)
    
    cursor.execute(query, params)
    
    columns = [description[0] for description in cursor.description]
    reports = []
    
    for row in cursor.fetchall():
        report_dict = dict(zip(columns, row))
        reports.append(report_dict)
    
    conn.close()
    
    return {
        "success": True,
        "count": len(reports),
        "reports": reports
    }

@app.get("/api/reports/{report_id}")
async def get_report(report_id: int):
    """Get a specific report by ID"""
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM reports WHERE id = ?", (report_id,))
    row = cursor.fetchone()
    
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Report not found")
    
    columns = [description[0] for description in cursor.description]
    report = dict(zip(columns, row))
    
    conn.close()
    
    return {"success": True, "report": report}

@app.get("/api/reports/track/{tracking_id}")
async def track_report(tracking_id: str):
    """
    Track report by tracking ID
    Used by tracking link feature
    """
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM reports WHERE tracking_id = ?", (tracking_id,))
    row = cursor.fetchone()
    
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Report not found")
    
    columns = [description[0] for description in cursor.description]
    report = dict(zip(columns, row))
    
    conn.close()
    
    return {"success": True, "report": report}

@app.put("/api/reports/{report_id}")
async def update_report(report_id: int, update: ReportUpdate):
    """
    Update report status
    Used by Officials Dashboard when assigning workers
    """
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    
    # Check if report exists
    cursor.execute("SELECT * FROM reports WHERE id = ?", (report_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Report not found")
    
    # Build update query
    updates = []
    params = []
    
    if update.status:
        updates.append("status = ?")
        params.append(update.status)
    
    if update.step is not None:
        updates.append("step = ?")
        params.append(update.step)
    
    if update.assigned_worker_id:
        updates.append("assigned_worker_id = ?")
        params.append(update.assigned_worker_id)
    
    if update.priority is not None:
        updates.append("priority = ?")
        params.append(update.priority)
    
    if update.votes is not None:
        updates.append("votes = ?")
        params.append(update.votes)
    
    if update.completion_image:
        updates.append("completion_image = ?")
        params.append(update.completion_image)
    
    if update.completion_latitude is not None:
        updates.append("completion_latitude = ?")
        params.append(update.completion_latitude)
    
    if update.completion_longitude is not None:
        updates.append("completion_longitude = ?")
        params.append(update.completion_longitude)
    
    # Always update the updated_at timestamp
    updates.append("updated_at = CURRENT_TIMESTAMP")
    
    if updates:
        query = f"UPDATE reports SET {', '.join(updates)} WHERE id = ?"
        params.append(report_id)
        cursor.execute(query, params)
        conn.commit()
    
    conn.close()
    
    return {"success": True, "message": "Report updated successfully"}

@app.delete("/api/reports/{report_id}")
async def delete_report(report_id: int):
    """
    Delete a report (reject)
    Used by Officials Dashboard
    """
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    
    cursor.execute("DELETE FROM reports WHERE id = ?", (report_id,))
    
    if cursor.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Report not found")
    
    conn.commit()
    conn.close()
    
    return {"success": True, "message": "Report deleted successfully"}

# ==================== IMAGE UPLOAD ====================

@app.post("/api/upload")
async def upload_image(file: UploadFile = File(...)):
    """
    Upload image for report
    Stores as base64 or saves to disk
    """
    # Create uploads directory if it doesn't exist
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    
    # Generate unique filename
    file_extension = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_extension}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)
    
    # Save file
    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)
    
    # Return URL
    image_url = f"/uploads/{unique_filename}"
    
    return {
        "success": True,
        "image_url": f"/api/uploads/{unique_filename}",
        "filename": unique_filename
    }

@app.get("/api/uploads/{filename}")
async def get_uploaded_file(filename: str):
    """Serve uploaded file"""
    file_path = os.path.join(UPLOAD_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(file_path)

# ==================== ANALYTICS ENDPOINTS ====================

@app.get("/api/analytics/summary")
async def get_analytics_summary():
    """Get analytics summary for dashboard"""
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    
    # Total reports
    cursor.execute("SELECT COUNT(*) FROM reports")
    total_reports = cursor.fetchone()[0]
    
    # Reports by status
    cursor.execute("""
        SELECT status, COUNT(*) as count 
        FROM reports 
        GROUP BY status
    """)
    status_counts = {row[0]: row[1] for row in cursor.fetchall()}
    
    # Reports by category
    cursor.execute("""
        SELECT category, COUNT(*) as count 
        FROM reports 
        GROUP BY category 
        ORDER BY count DESC
    """)
    category_counts = {row[0]: row[1] for row in cursor.fetchall()}
    
    # Average priority
    cursor.execute("SELECT AVG(priority) FROM reports")
    avg_priority = cursor.fetchone()[0] or 0
    
    conn.close()
    
    return {
        "success": True,
        "total_reports": total_reports,
        "status_breakdown": status_counts,
        "category_breakdown": category_counts,
        "average_priority": round(avg_priority, 2)
    }

# ==================== LEADERBOARD ====================

@app.get("/api/leaderboard")
async def get_leaderboard(limit: int = 10):
    """Get top contributors leaderboard"""
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT username, points, reports_count
        FROM users
        ORDER BY points DESC
        LIMIT ?
    """, (limit,))
    
    leaderboard = []
    for rank, row in enumerate(cursor.fetchall(), 1):
        leaderboard.append({
            "rank": rank,
            "name": row[0],
            "points": row[1],
            "reports": row[2]
        })
    
    conn.close()
    
    return {"success": True, "leaderboard": leaderboard}

# ==================== STARTUP MESSAGE ====================

@app.on_event("startup")
async def startup_event():
    print("\n" + "="*60)
    print("🌱 Clean-Sweep Backend Started Successfully!")
    print("="*60)
    print(f"📍 API URL: http://localhost:8000")
    print(f"📚 API Docs: http://localhost:8000/docs")
    print(f"🗄️  Database: {DATABASE}")
    print("="*60 + "\n")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
