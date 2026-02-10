# 🔗 Frontend-Backend Integration Guide

Complete guide to connect your Clean-Sweep frontend with the backend API.

## 🎯 Quick Start

### 1. Start Backend Server

```bash
cd backend
pip install -r requirements.txt
python main.py
```

Backend runs at: **http://localhost:8000**

### 2. Start Frontend

```bash
# In project root
npm run dev
```

Frontend runs at: **http://localhost:3000**

### 3. Test Connection

Visit: http://localhost:8000/docs

## 🔧 Frontend Updates Needed

### Step 1: Create API Client

Create `src/api/client.ts`:

```typescript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const api = {
  // Reports
  async createReport(report: {
    title: string;
    category: string;
    location: string;
    description?: string;
    image_url?: string;
  }) {
    const response = await fetch(`${API_URL}/api/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(report),
    });
    return response.json();
  },

  async getReports(status?: string) {
    const url = status
      ? `${API_URL}/api/reports?status=${encodeURIComponent(status)}`
      : `${API_URL}/api/reports`;
    const response = await fetch(url);
    return response.json();
  },

  async getReportByTracking(trackingId: string) {
    const response = await fetch(`${API_URL}/api/reports/track/${trackingId}`);
    return response.json();
  },

  async updateReport(reportId: number, update: {
    status?: string;
    step?: number;
    assigned_worker_id?: number;
  }) {
    const response = await fetch(`${API_URL}/api/reports/${reportId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(update),
    });
    return response.json();
  },

  async deleteReport(reportId: number) {
    const response = await fetch(`${API_URL}/api/reports/${reportId}`, {
      method: 'DELETE',
    });
    return response.json();
  },

  // Upload
  async uploadImage(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${API_URL}/api/upload`, {
      method: 'POST',
      body: formData,
    });
    
    const data = await response.json();
    return data.image_url;
  },

  // Analytics
  async getAnalytics() {
    const response = await fetch(`${API_URL}/api/analytics/summary`);
    return response.json();
  },

  async getLeaderboard() {
    const response = await fetch(`${API_URL}/api/leaderboard`);
    return response.json();
  },
};
```

### Step 2: Update App.tsx

Replace local state with API calls:

```typescript
import { useEffect } from 'react';
import { api } from './api/client';

export default function App() {
  const [reports, setReports] = useState<Report[]>([]);

  // Load reports on mount
  useEffect(() => {
    loadReports();
  }, [userRole]);

  const loadReports = async () => {
    try {
      const response = await api.getReports();
      if (response.success) {
        // Convert API format to frontend format
        const formattedReports = response.reports.map((r: any) => ({
          id: r.id,
          title: r.title,
          location: r.location,
          status: r.status,
          step: r.step,
          category: r.category,
          description: r.description,
          imageUrl: r.image_url,
          timestamp: new Date(r.timestamp),
        }));
        setReports(formattedReports);
      }
    } catch (error) {
      console.error('Failed to load reports:', error);
    }
  };

  const handleReportSubmit = async (report: Omit<Report, 'id' | 'timestamp' | 'status' | 'step'>) => {
    try {
      const response = await api.createReport({
        title: report.title,
        category: report.category,
        location: report.location,
        description: report.description,
        image_url: report.imageUrl,
      });

      if (response.success) {
        // Reload reports from server
        await loadReports();
        setActiveTab('home');
      }
    } catch (error) {
      console.error('Failed to submit report:', error);
      alert('Failed to submit report. Please try again.');
    }
  };

  // ... rest of component
}
```

### Step 3: Update ReportScreen.tsx

Handle image upload and API submission:

```typescript
const handleSubmit = async () => {
  if (!selectedFile) {
    alert('Please upload a photo');
    return;
  }
  if (!selectedCategory) {
    alert('Please select a category');
    return;
  }

  try {
    setIsSubmitting(true);

    // Upload image first if needed
    let imageUrl = previewUrl;
    if (selectedFile && !previewUrl?.startsWith('http')) {
      const uploadedUrl = await api.uploadImage(selectedFile);
      imageUrl = uploadedUrl;
    }

    const finalCategory = selectedCategory === 'Other' ? customCategory.trim() : selectedCategory;

    // Submit report to backend
    const response = await api.createReport({
      title: finalCategory,
      category: finalCategory,
      location: location,
      description: description || undefined,
      image_url: imageUrl,
    });

    if (response.success) {
      setTrackingId(response.tracking_id);
      const baseUrl = window.location.origin;
      setTrackingLink(`${baseUrl}/track/${response.tracking_id}`);
      setShowSuccessDialog(true);
      
      // Call parent onSubmit to update UI
      onSubmit({
        title: finalCategory,
        location: location,
        category: finalCategory,
        description: description || undefined,
        imageUrl: imageUrl || undefined,
      });
    }
  } catch (error) {
    console.error('Failed to submit report:', error);
    alert('Failed to submit report. Please try again.');
  } finally {
    setIsSubmitting(false);
  }
};
```

### Step 4: Update OfficialsDashboard.tsx

Connect assign/reject actions to backend:

```typescript
const assignWorker = async (complaintId: number) => {
  try {
    const response = await api.updateReport(complaintId, {
      status: 'In Progress',
      step: 3,
    });

    if (response.success) {
      // Update local state
      onUpdateReport(prev => prev.map(report => 
        report.id === complaintId 
          ? { ...report, status: 'In Progress', step: 3 }
          : report
      ));
    }
  } catch (error) {
    console.error('Failed to assign worker:', error);
    alert('Failed to assign worker. Please try again.');
  }
};

const rejectReport = async (complaintId: number) => {
  if (confirm('Are you sure you want to reject this report?')) {
    try {
      const response = await api.deleteReport(complaintId);
      
      if (response.success) {
        onUpdateReport(prev => prev.filter(report => report.id !== complaintId));
      }
    } catch (error) {
      console.error('Failed to reject report:', error);
      alert('Failed to reject report. Please try again.');
    }
  }
};
```

### Step 5: Environment Variables

Update `.env`:

```env
VITE_API_URL=http://localhost:8000
```

## 🧪 Testing the Integration

### 1. Test Report Submission

1. Start both servers
2. Login as "Citizen"
3. Go to "Report" tab
4. Upload photo and fill form
5. Submit report
6. Check backend console for API call
7. Verify in SQLite database: `backend/cleansweep.db`

### 2. Test Officials Dashboard

1. Login as "Official"
2. Should see reports from database
3. Click "Assign Worker" button
4. Verify status changes to "In Progress"
5. Check database for update

### 3. Test Tracking Link

1. Submit a report
2. Copy tracking ID (e.g., CS-20251129-1234)
3. Visit: http://localhost:8000/api/reports/track/CS-20251129-1234
4. Should return report details

## 📊 Database Inspection

### Using Command Line

```bash
cd backend
sqlite3 cleansweep.db

# View all reports
SELECT * FROM reports;

# View by status
SELECT * FROM reports WHERE status = 'Under Review';

# Exit
.exit
```

### Using DB Browser

Download: https://sqlitebrowser.org/

Open: `backend/cleansweep.db`

## 🔄 Data Flow

```
Frontend (React)
    ↓
API Client (src/api/client.ts)
    ↓
HTTP Request
    ↓
FastAPI Backend (port 8000)
    ↓
SQLite Database (cleansweep.db)
    ↓
Response JSON
    ↓
Frontend Updates UI
```

## 🚨 Common Issues

### Issue: CORS Error

**Solution:** Update backend `main.py` line 29:
```python
allow_origins=["http://localhost:3000", "*"]
```

### Issue: Connection Refused

**Solution:** Make sure backend is running on port 8000

### Issue: Image Upload Fails

**Solution:** Check `backend/uploads` folder is created

### Issue: Reports Not Showing

**Solution:** Check browser console and backend logs

## ✅ Verification Checklist

- [ ] Backend running on port 8000
- [ ] Frontend running on port 3000
- [ ] Can visit http://localhost:8000/docs
- [ ] Can submit report from frontend
- [ ] Report appears in Officials Dashboard
- [ ] Can assign worker and see status change
- [ ] Database file exists: `backend/cleansweep.db`
- [ ] No CORS errors in browser console

## 🎉 Success!

If all checks pass, your frontend and backend are fully integrated!

You now have:
✅ Full-stack working application
✅ Persistent data storage
✅ Real-time updates
✅ File upload capability
✅ Priority calculation
✅ Tracking system

## 📞 Need Help?

Check:
- Backend logs in terminal
- Frontend console in browser (F12)
- API docs: http://localhost:8000/docs
- Database contents using SQLite browser

---

**Made with 💚 for cleaner communities**
