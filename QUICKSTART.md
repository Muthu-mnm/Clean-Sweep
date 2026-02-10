# 🚀 Quick Start Guide - Clean-Sweep Full Stack

## Run Both Servers (Development)

### Terminal 1: Backend (Python FastAPI)
```bash
cd backend
pip install -r requirements.txt
python main.py
```
✅ Backend running at: **http://localhost:8000**
✅ API Docs at: **http://localhost:8000/docs**

### Terminal 2: Frontend (React + Vite)
```bash
npm install
npm run dev
```
✅ Frontend running at: **http://localhost:3000**

---

## 🎯 What You Have Now

### ✅ Complete Full-Stack Application
- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Python FastAPI + SQLite
- **Features**:
  - User & Official portals
  - Report submission with photo upload
  - Webcam/camera support
  - AI waste categorization (simulated)
  - Priority calculation algorithm
  - Tracking system with unique IDs
  - Officials dashboard with assign/reject
  - Analytics and leaderboard
  - Geolocation support

### 📦 Backend Features (Auto-Created)
- ✅ RESTful API endpoints
- ✅ SQLite database (auto-created)
- ✅ CORS enabled for frontend
- ✅ File upload handling
- ✅ Priority calculation algorithm
- ✅ Swagger API documentation
- ✅ Report lifecycle management

### 🔌 API Endpoints Available
- `POST /api/reports` - Submit new report
- `GET /api/reports` - Get all reports
- `GET /api/reports/{id}` - Get specific report
- `GET /api/reports/track/{tracking_id}` - Track report
- `PUT /api/reports/{id}` - Update report status
- `DELETE /api/reports/{id}` - Delete/reject report
- `POST /api/upload` - Upload image
- `GET /api/analytics/summary` - Dashboard stats
- `GET /api/leaderboard` - Top contributors

---

## 🔧 Connect Frontend to Backend

### Option 1: Using the API Client (Recommended)

File already created: `src/api/client.ts`

Update your components to use the API:

```typescript
import { api } from './api/client';

// Example: In App.tsx
const loadReports = async () => {
  const response = await api.getReports();
  if (response.success) {
    setReports(response.reports.map(formatApiReport));
  }
};

// Example: In ReportScreen.tsx
const handleSubmit = async () => {
  const response = await api.createReport({
    title: finalCategory,
    category: finalCategory,
    location: location,
    description: description,
    image_url: previewUrl
  });
};
```

### Option 2: Keep It As-Is

Your app already works without backend! The backend is optional for:
- Persistent data storage
- Production deployment
- Multi-user support
- Real database

---

## 📊 Database

SQLite database created automatically at: `backend/cleansweep.db`

### View Database
```bash
cd backend
sqlite3 cleansweep.db

# Commands
SELECT * FROM reports;
SELECT * FROM users;
.tables
.exit
```

Or use: [DB Browser for SQLite](https://sqlitebrowser.org/)

---

## 🧪 Test the Integration

### 1. Test Health Check
Visit: http://localhost:8000
Should see: `{"status": "online", "service": "Clean-Sweep API"}`

### 2. Test API Docs
Visit: http://localhost:8000/docs
Interactive Swagger UI to test all endpoints!

### 3. Test Report Submission
1. Open frontend: http://localhost:3000
2. Login as "Citizen"
3. Go to "Report" tab
4. Upload photo and submit report
5. Check backend terminal for API call
6. Check Officials Dashboard to see report

### 4. Test Officials Dashboard
1. Login as "Official"
2. Should see submitted reports
3. Click "Assign Worker"
4. Verify status changes

---

## 🌐 Deploy to Production

### Backend Deployment

**Railway.app** (Easiest):
```bash
cd backend
# Install Railway CLI
npm install -g @railway/cli
# Deploy
railway up
```

**Heroku**:
```bash
cd backend
echo "web: uvicorn main:app --host 0.0.0.0 --port \$PORT" > Procfile
git push heroku main
```

**Render.com**:
- Upload backend folder
- Build: `pip install -r requirements.txt`
- Start: `uvicorn main:app --host 0.0.0.0 --port $PORT`

### Frontend Deployment

**Vercel** (Recommended):
```bash
npm install -g vercel
vercel
```

**Netlify**:
```bash
npm run build
# Drag dist/ folder to netlify.com
```

Update `.env` with production backend URL:
```env
VITE_API_URL=https://your-backend.railway.app
```

---

## 📁 Project Structure

```
Clean-Sweep Mobile App Wire_frame/
├── backend/                    # 🆕 Python FastAPI Backend
│   ├── main.py                # Main API application
│   ├── requirements.txt       # Python dependencies
│   ├── README.md             # Backend documentation
│   ├── .env.example          # Environment template
│   └── cleansweep.db         # SQLite database (auto-created)
│
├── src/
│   ├── api/                   # 🆕 API Client
│   │   └── client.ts         # API integration layer
│   ├── components/           # React components
│   ├── App.tsx              # Main app
│   └── main.tsx             # Entry point
│
├── public/                   # Static assets
├── package.json             # Frontend dependencies
├── vite.config.ts          # Vite configuration
└── INTEGRATION_GUIDE.md    # 🆕 Full integration guide
```

---

## 💡 Next Steps

### Immediate
1. ✅ Run backend: `cd backend && python main.py`
2. ✅ Run frontend: `npm run dev`
3. ✅ Test report submission
4. ✅ Verify in Officials Dashboard

### Optional Enhancements
- [ ] Add user authentication (JWT)
- [ ] Connect to real AI API for waste detection
- [ ] Add email notifications
- [ ] Implement real-time updates (WebSocket)
- [ ] Add image compression
- [ ] Deploy to production

---

## 🐛 Troubleshooting

### Backend won't start
```bash
# Install Python dependencies
cd backend
pip install --upgrade pip
pip install -r requirements.txt
python main.py
```

### Port already in use
```bash
# Windows
netstat -ano | findstr :8000
taskkill /PID <pid> /F

# Linux/Mac
lsof -ti:8000 | xargs kill -9
```

### CORS errors
Update `backend/main.py` line 29:
```python
allow_origins=["http://localhost:3000", "*"]
```

### Frontend can't connect
1. Check backend is running on port 8000
2. Check browser console for errors
3. Verify API_URL in `.env`: `VITE_API_URL=http://localhost:8000`

---

## 📞 Support

- **Backend API Docs**: http://localhost:8000/docs
- **Integration Guide**: Read `INTEGRATION_GUIDE.md`
- **Backend README**: Read `backend/README.md`
- **Deployment Guide**: Read `DEPLOYMENT.md`

---

## 🎉 You're All Set!

Your Clean-Sweep application now has:
✅ Complete frontend (React + TypeScript)
✅ Complete backend (Python FastAPI)
✅ Database (SQLite)
✅ REST API (all endpoints)
✅ File upload (images)
✅ Priority system
✅ Tracking system
✅ Officials dashboard
✅ Ready to deploy!

**Happy coding! 🌱**
