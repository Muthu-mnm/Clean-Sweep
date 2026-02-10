// Clean-Sweep API Client
// Complete API integration for frontend with Offline/Demo Mode support

const getEnvVar = (key: string) => {
  try {
    return (import.meta as any).env?.[key];
  } catch {
    return undefined;
  }
};

const isProd = (import.meta as any).env?.PROD;
const API_URL = getEnvVar('VITE_API_URL') || (isProd ? '' : 'http://localhost:8000');

// Mock Data Management for Offline/Demo Mode
const MOCK_STORAGE_KEY = 'clean_sweep_mock_data';

interface MockData {
  reports: any[];
  users: any[];
}

function getMockData(): MockData {
  try {
    if (typeof localStorage === 'undefined') return { reports: [], users: [] };
    const data = localStorage.getItem(MOCK_STORAGE_KEY);
    return data ? JSON.parse(data) : { reports: [], users: [] };
  } catch (e) {
    console.warn('Failed to load mock data', e);
    return { reports: [], users: [] };
  }
}

function saveMockData(data: MockData) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save mock data', e);
    throw new Error('Local storage is full or unavailable');
  }
}

export interface ApiReport {
  title: string;
  category: string;
  location: string;
  description?: string;
  image_url?: string | null;
  tracking_id?: string;
}

export interface ApiReportUpdate {
  status?: string;
  step?: number;
  assigned_worker_id?: number;
  votes?: number;
  priority?: number;
  completion_image?: string;
  completion_latitude?: number;
  completion_longitude?: number;
}

export const apiClient = {
  // ==================== REPORTS ====================

  async createReport(report: ApiReport) {
    try {
      // Attempt to reach the backend
      const response = await fetch(`${API_URL}/api/reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(report),
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.warn('API unavailable, switching to offline/demo mode:', error);

      try {
        // Fallback to local storage
        const data = getMockData();
        const newReport = {
          id: Date.now(),
          ...report,
          status: 'Under Review',
          step: 2,
          priority: 50,
          priority_label: 'Medium',
          timestamp: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        data.reports.push(newReport);
        saveMockData(data);

        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));

        return {
          success: true,
          report_id: newReport.id,
          tracking_id: report.tracking_id,
          message: 'Report saved locally (Demo Mode)'
        };
      } catch (fallbackError) {
        console.error('Offline fallback failed:', fallbackError);
        throw new Error(`Offline submission failed: ${fallbackError instanceof Error ? fallbackError.message : String(fallbackError)}`);
      }
    }
  },

  async getReports(status?: string, limit: number = 100) {
    try {
      let url = `${API_URL}/api/reports?limit=${limit}`;
      if (status) url += `&status=${encodeURIComponent(status)}`;

      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch reports');
      return await response.json();
    } catch (error) {
      console.warn('API unavailable, using mock mode');
      const data = getMockData();
      let reports = [...data.reports];

      if (status) {
        reports = reports.filter(r => r.status === status);
      }

      reports.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      return { success: true, count: reports.length, reports: reports.slice(0, limit) };
    }
  },

  async getReport(reportId: number) {
    try {
      const response = await fetch(`${API_URL}/api/reports/${reportId}`);
      if (!response.ok) throw new Error('Report not found');
      return await response.json();
    } catch (error) {
      const data = getMockData();
      const report = data.reports.find(r => r.id === reportId);
      if (!report) throw new Error('Report not found locally');
      return { success: true, report };
    }
  },

  async trackReport(trackingId: string) {
    try {
      const response = await fetch(`${API_URL}/api/reports/track/${trackingId}`);
      if (!response.ok) throw new Error('Report not found');
      return await response.json();
    } catch (error) {
      const data = getMockData();
      const report = data.reports.find(r => r.tracking_id === trackingId);
      if (!report) throw new Error('Report not found locally');
      return { success: true, report };
    }
  },

  async updateReport(reportId: number, update: ApiReportUpdate) {
    try {
      const response = await fetch(`${API_URL}/api/reports/${reportId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(update),
      });
      if (!response.ok) throw new Error('Failed to update report');
      return await response.json();
    } catch (error) {
      const data = getMockData();
      const index = data.reports.findIndex(r => r.id === reportId);
      if (index === -1) throw new Error('Report not found locally');

      data.reports[index] = { ...data.reports[index], ...update, updated_at: new Date().toISOString() };
      saveMockData(data);
      return { success: true, message: 'Report updated locally' };
    }
  },

  async deleteReport(reportId: number) {
    try {
      const response = await fetch(`${API_URL}/api/reports/${reportId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete report');
      return await response.json();
    } catch (error) {
      const data = getMockData();
      data.reports = data.reports.filter(r => r.id !== reportId);
      saveMockData(data);
      return { success: true, message: 'Report deleted locally' };
    }
  },

  // ==================== FILE UPLOAD ====================

  async uploadImage(file: File) {
    try {
      const formData = new FormData();
      formData.append('file', file);

      // Try to upload with a short timeout to fail fast if offline
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);

      const response = await fetch(`${API_URL}/api/upload`, {
        method: 'POST',
        body: formData,
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!response.ok) throw new Error('Failed to upload image');
      const data = await response.json();
      return data.image_url;
    } catch (error) {
      console.warn('API unavailable, using local image');
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
    }
  },

  // ==================== ANALYTICS ====================

  async getAnalytics() {
    try {
      const response = await fetch(`${API_URL}/api/analytics/summary`);
      if (!response.ok) throw new Error('Failed to fetch analytics');
      return await response.json();
    } catch (error) {
      const data = getMockData();
      const reports = data.reports;

      const statusCounts: Record<string, number> = {};
      const categoryCounts: Record<string, number> = {};
      let totalPriority = 0;

      reports.forEach(r => {
        statusCounts[r.status] = (statusCounts[r.status] || 0) + 1;
        categoryCounts[r.category] = (categoryCounts[r.category] || 0) + 1;
        totalPriority += (r.priority || 0);
      });

      return {
        success: true,
        total_reports: reports.length,
        status_breakdown: statusCounts,
        category_breakdown: categoryCounts,
        average_priority: reports.length ? Math.round(totalPriority / reports.length) : 0
      };
    }
  },

  async getLeaderboard(limit: number = 10) {
    try {
      const response = await fetch(`${API_URL}/api/leaderboard?limit=${limit}`);
      if (!response.ok) throw new Error('Failed to fetch leaderboard');
      return await response.json();
    } catch (error) {
      return {
        success: true,
        leaderboard: [
          { rank: 1, name: 'Demo User', points: 1250, reports: 15 },
          { rank: 2, name: 'Eco Warrior', points: 980, reports: 12 },
          { rank: 3, name: 'Clean City', points: 750, reports: 8 },
        ]
      };
    }
  },

  // ==================== HEALTH CHECK ====================

  async healthCheck() {
    try {
      const response = await fetch(`${API_URL}/api/health`);
      return response.ok;
    } catch {
      return false;
    }
  },
};

export function formatApiReport(apiReport: any) {
  return {
    id: apiReport.id,
    title: apiReport.title,
    location: apiReport.location,
    status: apiReport.status,
    step: apiReport.step,
    category: apiReport.category,
    description: apiReport.description || undefined,
    imageUrl: apiReport.image_url || undefined,
    timestamp: new Date(apiReport.timestamp),
  };
}
