# 🚀 Clean-Sweep Backend API

Complete Python FastAPI backend for the Clean-Sweep Municipal Waste Management System.

## ✅ Features

- **FastAPI** - Modern, fast web framework
- **SQLite** - Embedded database (zero configuration)
- **CORS Enabled** - Connects seamlessly with frontend
- **RESTful API** - All endpoints match frontend requirements
- **Auto-generated API Docs** - Swagger UI included
- **File Upload Support** - For photo evidence
- **Priority Calculation** - AI-powered report prioritization
- **Tracking System** - Unique tracking IDs for reports

## 📦 Installation

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)

### Quick Start

```bash
# Navigate to backend directory
cd backend

# Install dependencies
pip install -r requirements.txt

# Run the server
python main.py
```

The backend will start at: **http://localhost:8000**

## 🌐 API Endpoints

### Health Check
- `GET /` - Service status
- `GET /api/health` - Detailed health check

### Authentication
- `POST /api/login` - User login
- `POST /api/users` - Create new user

### Reports (Core Functionality)
- `POST /api/reports` - Submit new report ✨
- `GET /api/reports` - Get all reports (with filters)
- `GET /api/reports/{id}` - Get specific report
- `GET /api/reports/track/{tracking_id}` - Track report by ID ✨
- `PUT /api/reports/{id}` - Update report status ✨
- `DELETE /api/reports/{id}` - Delete/reject report ✨

### File Upload
- `POST /api/upload` - Upload image for report

### Analytics
- `GET /api/analytics/summary` - Dashboard statistics
- `GET /api/leaderboard` - Top contributors

## 📊 Database Schema

### Tables Created Automatically

**users**
- id, username, email, role, points, reports_count, created_at

**reports**
- id, tracking_id, user_id, title, category, location, description
- image_url, status, step, priority, priority_label, timestamp
- assigned_worker_id, resolved_at

**comments**
- id, report_id, user_id, content, created_at

**workers**
- id, name, specialization, available, created_at

## 🔗 Frontend Integration

### Update Frontend API Calls

Replace frontend state management with API calls:

```typescript
// In src/App.tsx or create src/api/client.ts

const API_URL = 'http://localhost:8000';

// Submit report
async function submitReport(reportData) {
  const response = await fetch(`${API_URL}/api/reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(reportData)
  });
  return response.json();
}

// Get all reports
async function getReports(status = null) {
  const url = status 
    ? `${API_URL}/api/reports?status=${status}`
    : `${API_URL}/api/reports`;
  const response = await fetch(url);
  return response.json();
}

// Update report (assign worker)
async function assignWorker(reportId) {
  const response = await fetch(`${API_URL}/api/reports/${reportId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      status: 'In Progress', 
      step: 3 
    })
  });
  return response.json();
}
```

## 📸 Image Upload Example

```typescript
async function uploadImage(file) {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await fetch(`${API_URL}/api/upload`, {
    method: 'POST',
    body: formData
  });
  
  const data = await response.json();
  return data.image_url; // Use this in report
}
```

## 🧪 Testing the API

### Using Browser
Visit: http://localhost:8000/docs

Interactive Swagger UI for testing all endpoints!

### Using curl

```bash
# Health check
curl http://localhost:8000/

# Create report
curl -X POST http://localhost:8000/api/reports \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Waste Overflow",
    "category": "Waste Overflow",
    "location": "123 Main St",
    "description": "Large pile of waste"
  }'

# Get all reports
curl http://localhost:8000/api/reports

# Get reports under review
curl http://localhost:8000/api/reports?status=Under%20Review
```

## 🔧 Configuration

### Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

### CORS Configuration

Edit `main.py` line 29 to add your frontend URL:

```python
allow_origins=[
    "http://localhost:3000",      # Development
    "https://yourapp.com",         # Production
]
```

## 📁 Project Structure

```
backend/
├── main.py              # Main FastAPI application
├── requirements.txt     # Python dependencies
├── .env.example        # Environment template
├── README.md           # This file
├── cleansweep.db       # SQLite database (auto-created)
└── uploads/            # Image storage (auto-created)
```

## 🚀 Production Deployment

### Option 1: Railway.app

```bash
# Install Railway CLI
npm install -g @railway/cli

# Deploy
railway up
```

### Option 2: Heroku

```bash
# Create Procfile
echo "web: uvicorn main:app --host 0.0.0.0 --port \$PORT" > Procfile

# Deploy
git push heroku main
```

### Option 3: Docker

```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

```bash
docker build -t cleansweep-backend .
docker run -p 8000:8000 cleansweep-backend
```

## 🔒 Security Notes

⚠️ **Before Production:**

1. **Add Authentication** - Implement JWT tokens
2. **Validate Input** - Add input sanitization
3. **HTTPS Only** - Enable SSL certificates
4. **Rate Limiting** - Prevent API abuse
5. **Environment Variables** - Never commit secrets
6. **Database** - Use PostgreSQL/MySQL instead of SQLite

## 📊 Priority Calculation

Reports are automatically prioritized based on:

- **Category Weight**
  - Hazardous Waste: +30
  - Illegal Dumping: +25
  - Overflowing Bin: +20
  - Waste Overflow: +15
  - Litter/Other: +10

- **Time Urgency**: +2 points per hour (max +20)

**Priority Labels:**
- Critical: 85+
- High: 70-84
- Medium: 50-69
- Low: <50

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Windows
netstat -ano | findstr :8000
taskkill /PID <pid> /F

# Linux/Mac
lsof -ti:8000 | xargs kill -9
```

### CORS Errors
Check that frontend URL is in `allow_origins` list in `main.py`

### Database Locked
Close any database browser tools or restart the backend

## 📞 Support

- API Documentation: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
- FastAPI Docs: https://fastapi.tiangolo.com

---

**Ready to connect with frontend!** 🌱

Run both:
1. Backend: `python main.py` (port 8000)
2. Frontend: `npm run dev` (port 3000)

Then your app is fully functional! 🚀
