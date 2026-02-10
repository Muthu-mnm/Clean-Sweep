import { useState, useEffect } from 'react';
import { LoginScreen } from './components/LoginScreen';
import { HomeScreen } from './components/HomeScreen';
import { ReportScreen } from './components/ReportScreen';
import { DashboardScreen } from './components/DashboardScreen';
import { CommunityScreen } from './components/CommunityScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { OfficialsDashboard } from './components/OfficialsDashboard';
import { WorkerDashboard } from './components/WorkerDashboard';
import { Home, FileText, BarChart3, Users, User, LogOut, Menu, X } from 'lucide-react';
import { apiClient } from './api/client';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';

export interface Report {
  id: number;
  title: string;
  location: string;
  status: string;
  step: number;
  category: string;
  description?: string;
  imageUrl?: string;
  timestamp: Date;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [userRole, setUserRole] = useState<'user' | 'official' | 'worker' | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Restore user session from localStorage on mount
  useEffect(() => {
    const savedRole = localStorage.getItem('userRole') as 'user' | 'official' | 'worker' | null;
    const savedTab = localStorage.getItem('activeTab');
    
    if (savedRole) {
      setUserRole(savedRole);
      if (savedTab) {
        setActiveTab(savedTab);
      } else if (savedRole === 'official') {
        setActiveTab('officials');
      } else if (savedRole === 'worker') {
        setActiveTab('worker');
      }
      console.log('Restored session:', savedRole);
    }
  }, []);

  // Fetch reports from backend on mount
  useEffect(() => {
    const fetchReports = async () => {
      try {
        const data = await apiClient.getReports();
        // Convert backend reports to frontend format
        const formattedReports: Report[] = data.reports.map((r: any) => ({
          id: r.id,
          title: r.title,
          location: r.location,
          status: r.status || 'Under Review',
          step: r.step || 2,
          category: r.category.replace(/_/g, ' '),
          description: r.description,
          imageUrl: r.image_url,
          timestamp: new Date(r.created_at)
        }));
        setReports(formattedReports);
        console.log('Loaded reports from backend:', formattedReports.length);
      } catch (error) {
        console.error('Failed to fetch reports:', error);
      }
    };
    fetchReports();
  }, []);

  // Save session to localStorage whenever userRole or activeTab changes
  useEffect(() => {
    if (userRole) {
      localStorage.setItem('userRole', userRole);
      localStorage.setItem('activeTab', activeTab);
    }
  }, [userRole, activeTab]);

  const handleLogin = (role: 'user' | 'official' | 'worker') => {
    console.log('Login as:', role);
    setUserRole(role);
    if (role === 'official') {
      setActiveTab('officials');
      console.log('Set activeTab to officials');
    } else if (role === 'worker') {
      setActiveTab('worker');
      console.log('Set activeTab to worker');
    } else {
      setActiveTab('home');
    }
  };

  const handleLogout = () => {
    setUserRole(null);
    setActiveTab('home');
    localStorage.removeItem('userRole');
    localStorage.removeItem('activeTab');
  };

  const handleReportSubmit = async (report: Omit<Report, 'id' | 'timestamp' | 'status' | 'step'>) => {
    const newReport: Report = {
      ...report,
      id: Date.now(),
      timestamp: new Date(),
      status: 'Under Review',
      step: 2
    };
    // Add to local state immediately for instant feedback
    setReports(prev => [newReport, ...prev]);
    setActiveTab('home');
  };

  return (
    <>
      <Toaster position="top-right" richColors closeButton />
      <div className="min-h-screen bg-slate-100">
      {/* Show Login Screen if not logged in */}
      {!userRole ? (
        <div className="min-h-screen flex flex-col">
          {/* App Header - Login */}
          <div className="bg-emerald-600 text-white px-6 py-6 shadow-lg">
            <div className="max-w-7xl mx-auto">
              <h1 className="text-3xl">Clean-Sweep</h1>
              <p className="text-lg opacity-90">Welcome to Municipal Waste Management System</p>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="w-full max-w-2xl">
              <LoginScreen onLogin={handleLogin} />
            </div>
          </div>
        </div>
      ) : (
        <div className="min-h-screen flex flex-col">
          {/* App Header - Logged In */}
          <div className="bg-emerald-600 text-white px-6 py-3 shadow-lg">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold">Clean-Sweep</h1>
                <p className="text-sm opacity-90">
                  {userRole === 'official' ? 'Officials Portal' : userRole === 'worker' ? 'Worker Portal' : 'Municipal Issue Reporting'}
                </p>
              </div>
              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="bg-white/20 hover:bg-white/30 transition-colors rounded-lg px-4 py-2 flex items-center gap-2"
                title="Logout"
              >
                <LogOut size={18} />
                <span className="text-sm">Logout</span>
              </button>
            </div>
          </div>

          <div className="flex-1 relative">
            {/* User Role - Sidebar Navigation */}
            {userRole === 'user' && (
              <div className="h-[calc(100vh-72px)]">
                {/* Sidebar - Fixed Position Overlay */}
                {sidebarOpen && (
                  <div className="fixed top-[72px] left-0 h-[calc(100vh-72px)] w-64 bg-white border-r border-slate-200 flex flex-col shadow-lg z-40">
                    {/* Toggle Button */}
                    <div className="p-4 border-b border-slate-200">
                      <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-slate-100 transition-colors"
                        title="Collapse sidebar"
                      >
                        <X size={20} />
                      </button>
                    </div>
                    
                    <nav className="flex-1 p-4 space-y-2 overflow-auto">
                      <NavItemSidebar
                        icon={<Home size={20} />}
                        label="Home"
                        active={activeTab === 'home'}
                        onClick={() => setActiveTab('home')}
                        collapsed={false}
                      />
                      <NavItemSidebar
                        icon={<FileText size={20} />}
                        label="Report"
                        active={activeTab === 'report'}
                        onClick={() => setActiveTab('report')}
                        collapsed={false}
                      />
                      <NavItemSidebar
                        icon={<BarChart3 size={20} />}
                        label="Dashboard"
                        active={activeTab === 'dashboard'}
                        onClick={() => setActiveTab('dashboard')}
                        collapsed={false}
                      />
                      <NavItemSidebar
                        icon={<Users size={20} />}
                        label="Community"
                        active={activeTab === 'community'}
                        onClick={() => setActiveTab('community')}
                        collapsed={false}
                      />
                      <NavItemSidebar
                        icon={<User size={20} />}
                        label="Profile"
                        active={activeTab === 'profile'}
                        onClick={() => setActiveTab('profile')}
                        collapsed={false}
                      />
                    </nav>
                  </div>
                )}
                
                {/* Toggle Button - Fixed Position when Sidebar Closed */}
                {!sidebarOpen && (
                  <div className="fixed top-[72px] left-0 z-50 p-4">
                    <button
                      onClick={() => setSidebarOpen(!sidebarOpen)}
                      className="bg-white border border-slate-200 rounded-lg p-2 shadow-lg hover:bg-slate-50 transition-colors"
                      title="Expand sidebar"
                    >
                      <Menu size={20} />
                    </button>
                  </div>
                )}

                {/* Main Content - Full Width */}
                <div className="h-full overflow-auto bg-slate-50">
                  <div className="max-w-7xl mx-auto p-6">
                    {activeTab === 'home' && <HomeScreen reports={reports} />}
                    {activeTab === 'report' && <ReportScreen onSubmit={handleReportSubmit} />}
                    {activeTab === 'dashboard' && <DashboardScreen />}
                    {activeTab === 'community' && <CommunityScreen />}
                    {activeTab === 'profile' && <ProfileScreen />}
                  </div>
                </div>
              </div>
            )}

            {/* Official Role - Full Width */}
            {userRole === 'official' && (
              <div className="h-[calc(100vh-88px)] overflow-auto bg-slate-50">
                <div className="max-w-7xl mx-auto p-6">
                  <OfficialsDashboard reports={reports} onUpdateReport={setReports} />
                </div>
              </div>
            )}

            {/* Worker Role - Full Width */}
            {userRole === 'worker' && (
              <div className="h-[calc(100vh-88px)] overflow-auto bg-slate-50">
                <div className="max-w-7xl mx-auto p-6">
                  <WorkerDashboard />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
    </>
  );
}

function NavItemSidebar({ 
  icon, 
  label, 
  active, 
  onClick,
  collapsed 
}: { 
  icon: React.ReactNode; 
  label: string; 
  active: boolean; 
  onClick: () => void;
  collapsed?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
        active 
          ? 'bg-emerald-50 text-emerald-600 border-l-4 border-emerald-600' 
          : 'text-slate-600 hover:bg-slate-50'
      } ${collapsed ? 'justify-center' : ''}`}
      title={collapsed ? label : undefined}
    >
      {icon}
      {!collapsed && <span>{label}</span>}
    </button>
  );
}