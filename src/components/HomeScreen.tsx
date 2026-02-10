import { useState, useEffect } from 'react';
import { Bell, MapPin, ChevronRight, Upload, CheckCircle, ThumbsUp } from 'lucide-react';
import { Badge } from './ui/badge';
import { WasteDetector } from './WasteDetector';
import { ReportStatusModal } from './ReportStatusModal';
import { Report } from '../App';
import { Button } from './ui/button';
import { apiClient } from '../api/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { toast } from 'sonner';

interface HomeScreenProps {
  reports: Report[];
}

export function HomeScreen({ reports }: HomeScreenProps) {
  const [isWasteDetectorOpen, setIsWasteDetectorOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [localReports, setLocalReports] = useState<any[]>([]);
  const [votedReports, setVotedReports] = useState<Set<number>>(new Set());
  const [loadingLocal, setLoadingLocal] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showAllActiveReports, setShowAllActiveReports] = useState(false);
  const [showAllCompletedReports, setShowAllCompletedReports] = useState(false);
  
  // Separate active and closed reports
  const activeReports = reports.filter(report => report.status !== 'Verified');
  const completedReports = reports.filter(report => report.status === 'Verified');
  const resolvedCount = reports.filter(report => report.status === 'Resolved' || report.status === 'Verified').length;
  const totalPoints = reports.length * 50; // 50 points per report

  // Sample local reports data
  const sampleLocalReports = [
    {
      id: 1001,
      title: "Overflowing waste bin at Main Street Park",
      location: "Main Street Park, Downtown",
      description: "Large waste bin near playground is overflowing. Urgent attention needed as it's attracting pests.",
      category: "Overflowing Bins",
      priority: 75,
      votes: 23,
      status: "Submitted",
      step: 1,
      tracking_id: "CLN-2025-1001"
    },
    {
      id: 1002,
      title: "Illegal dumping site on River Road",
      location: "River Road, Near Bridge",
      description: "Construction debris and household waste dumped illegally. Creating health hazard for nearby residents.",
      category: "Illegal Dumping",
      priority: 85,
      votes: 18,
      status: "Submitted",
      step: 1,
      tracking_id: "CLN-2025-1002"
    },
    {
      id: 1003,
      title: "Broken glass and litter at Central Bus Stop",
      location: "Central Bus Stop, Market Area",
      description: "Broken beer bottles and food waste scattered around bus shelter. Safety concern for commuters.",
      category: "Litter",
      priority: 65,
      votes: 15,
      status: "Submitted",
      step: 1,
      tracking_id: "CLN-2025-1003"
    },
    {
      id: 1004,
      title: "Medical waste near City Hospital back gate",
      location: "City Hospital, Back Gate",
      description: "Suspicious medical waste items found near hospital perimeter. Immediate action required.",
      category: "Hazardous Waste",
      priority: 95,
      votes: 12,
      status: "Submitted",
      step: 1,
      tracking_id: "CLN-2025-1004"
    },
    {
      id: 1005,
      title: "Plastic bottles clogging drainage near School",
      location: "Green Valley School, Gate 2",
      description: "Storm drain blocked with plastic bottles causing water logging during rain.",
      category: "Blocked Drains",
      priority: 70,
      votes: 9,
      status: "Submitted",
      step: 1,
      tracking_id: "CLN-2025-1005"
    },
    {
      id: 1006,
      title: "Old furniture dumped on sidewalk",
      location: "Oak Avenue, Residential Area",
      description: "Broken furniture and mattress blocking pedestrian walkway.",
      category: "Illegal Dumping",
      priority: 60,
      votes: 7,
      status: "Submitted",
      step: 1,
      tracking_id: "CLN-2025-1006"
    },
    {
      id: 1007,
      title: "Garden waste pile near Community Center",
      location: "Community Center, East Wing",
      description: "Large pile of garden clippings and branches left unattended for weeks.",
      category: "Garden Waste",
      priority: 55,
      votes: 5,
      status: "Submitted",
      step: 1,
      tracking_id: "CLN-2025-1007"
    }
  ];

  // Fetch nearby/local reports for voting
  useEffect(() => {
    const fetchLocalReports = async () => {
      try {
        const data = await apiClient.getReports('Submitted');
        // Sort by votes (priority) descending
        const sorted = (data.reports || []).sort((a: any, b: any) => (b.votes || 0) - (a.votes || 0));
        
        // If no reports from backend, use sample data
        if (sorted.length === 0) {
          setLocalReports(sampleLocalReports);
        } else {
          setLocalReports(sorted);
        }
      } catch (error) {
        console.error('Failed to fetch local reports:', error);
        // Use sample data on error
        setLocalReports(sampleLocalReports);
      } finally {
        setLoadingLocal(false);
      }
    };
    fetchLocalReports();
  }, []);

  const handleVote = async (reportId: number) => {
    if (votedReports.has(reportId)) {
      alert('You have already voted for this report');
      return;
    }

    try {
      // Get current report data
      const report = localReports.find(r => r.id === reportId);
      const currentVotes = report?.votes || 0;
      const currentPriority = report?.priority || 50;
      
      // Update votes and recalculate priority
      const newVotes = currentVotes + 1;
      const newPriority = Math.min(100, currentPriority + 5); // Each vote adds 5 to priority, max 100
      
      // Check if this is a sample report (ID >= 1000) or a real backend report
      const isSampleReport = reportId >= 1000;
      
      if (!isSampleReport) {
        // Only call API for real backend reports
        await apiClient.updateReport(reportId, { 
          votes: newVotes,
          priority: newPriority 
        });
      }
      
      // Update local state (works for both sample and real reports)
      setLocalReports(prev => 
        prev.map(r => 
          r.id === reportId 
            ? { ...r, votes: newVotes, priority: newPriority }
            : r
        ).sort((a, b) => (b.votes || 0) - (a.votes || 0))
      );
      
      setVotedReports(prev => new Set(prev).add(reportId));
      
      toast.success('Vote Recorded!', {
        description: 'Your support helps prioritize this issue.',
        duration: 3000
      });
    } catch (error) {
      console.error('Failed to vote:', error);
      toast.error('Vote Failed', {
        description: 'Unable to record your vote. Please try again.',
        duration: 4000
      });
    }
  };

  const handleReportClick = (report: Report) => {
    setSelectedReport(report);
    setIsStatusModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Announcement */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
        <Bell size={20} className="text-blue-600 mt-0.5" />
        <div>
          <p className="text-sm text-blue-900">Community Clean-up Drive this Saturday!</p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard label="My Reports" value={reports.length.toString()} />
        <StatCard label="Resolved" value={resolvedCount.toString()} />
        <StatCard label="Points" value={totalPoints.toString()} />
      </div>

      {/* Tabs for Dashboard and Local Reports */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-white rounded-full p-1 border border-slate-200 h-auto">
          <TabsTrigger 
            value="dashboard"
            className="rounded-full data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-md data-[state=inactive]:text-slate-600 hover:bg-slate-50 transition-all duration-200 py-2 px-4 font-medium border-0"
          >
            My Dashboard
          </TabsTrigger>
          <TabsTrigger 
            value="local-reports"
            className="rounded-full data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-md data-[state=inactive]:text-slate-600 hover:bg-slate-50 transition-all duration-200 py-2 px-4 font-medium border-0 flex items-center gap-2"
          >
            Local Reports
            {localReports.length > 0 && (
              <Badge className="bg-emerald-600 text-white rounded-full px-2 py-0.5 text-xs">{localReports.length}</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Dashboard Tab Content */}
        <TabsContent value="dashboard" className="space-y-6 mt-6">

      {/* Proper Disposal - AI Waste Detection */}
      <div>
        <h2 className="text-xl mb-4">Proper Disposal</h2>
        <div className="bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-3">
            <Upload size={24} className="text-emerald-600" />
            <div>
              <h3 className="text-base font-medium">Find Disposal Site</h3>
              <p className="text-sm text-slate-600">Upload waste photo for AI detection</p>
            </div>
          </div>
          <Button 
            onClick={() => setIsWasteDetectorOpen(true)}
            className="w-full bg-emerald-600 hover:bg-emerald-700 gap-2"
          >
            <Upload size={16} />
            Upload & Detect Waste
          </Button>
        </div>
      </div>

      {/* Waste Detector Sheet */}
      <WasteDetector 
        isOpen={isWasteDetectorOpen} 
        onClose={() => setIsWasteDetectorOpen(false)} 
      />

      {/* My Active Reports */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl">My Active Reports</h2>
          {activeReports.length > 6 && (
            <button 
              className="text-sm text-emerald-600 flex items-center gap-1 hover:text-emerald-700"
              onClick={() => setShowAllActiveReports(!showAllActiveReports)}
            >
              {showAllActiveReports ? 'Show Less' : 'View All'} <ChevronRight size={16} />
            </button>
          )}
        </div>
        {activeReports.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
            <p className="text-slate-500">No active reports yet. Start by reporting an issue!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(showAllActiveReports ? activeReports : activeReports.slice(0, 6)).map((report) => (
              <ReportCard key={report.id} report={report} onClick={() => handleReportClick(report)} />
            ))}
          </div>
        )}

        {/* Completed Reports */}
        {completedReports.length > 0 && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium">Completed Reports</h3>
              <div className="flex items-center gap-3">
                <span className="text-sm text-slate-500">{completedReports.length} closed</span>
                {completedReports.length > 6 && (
                  <button 
                    className="text-sm text-emerald-600 flex items-center gap-1 hover:text-emerald-700"
                    onClick={() => setShowAllCompletedReports(!showAllCompletedReports)}
                  >
                    {showAllCompletedReports ? 'Show Less' : 'View All'} <ChevronRight size={16} />
                  </button>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(showAllCompletedReports ? completedReports : completedReports.slice(0, 6)).map((report) => (
                <ReportCard key={report.id} report={report} onClick={() => handleReportClick(report)} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Nearby Community Stats */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <MapPin size={20} className="text-emerald-600" />
          <h3 className="text-lg">Nearby Activity (2km)</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 bg-slate-50 rounded-lg">
            <div className="text-3xl text-emerald-600">24</div>
            <div className="text-sm text-slate-600">Reported</div>
          </div>
          <div className="text-center p-4 bg-slate-50 rounded-lg">
            <div className="text-3xl text-emerald-600">89%</div>
            <div className="text-sm text-slate-600">Resolved</div>
          </div>
        </div>
      </div>
        </TabsContent>

        {/* Local Reports Tab Content */}
        <TabsContent value="local-reports" className="space-y-6 mt-6">
          <div>
            <div className="mb-4">
              <h2 className="text-2xl font-semibold">Community Reports</h2>
              <p className="text-sm text-slate-500 mt-1">Vote to prioritize issues in your area</p>
            </div>
            
            {loadingLocal ? (
              <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
                <div className="animate-spin inline-block w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full mb-3"></div>
                <p className="text-sm text-slate-500">Loading local reports...</p>
              </div>
            ) : localReports.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
                <p className="text-slate-500">No reports from your area yet</p>
                <p className="text-xs text-slate-400 mt-1">Be the first to report an issue in your community!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {localReports.map((report, index) => (
                  <div key={report.id} className="bg-white border border-slate-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
                    <div className="flex items-start gap-4">
                      <div className="bg-emerald-100 text-emerald-700 rounded-full w-10 h-10 flex items-center justify-center text-sm font-bold shrink-0">
                        #{index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h3 className="text-base font-semibold line-clamp-2">{report.title}</h3>
                          <Badge className="bg-slate-100 text-slate-700 shrink-0">
                            {report.category}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-500 flex items-center gap-1.5 mb-2">
                          <MapPin size={14} />
                          <span className="truncate">{report.location}</span>
                        </p>
                        {report.description && (
                          <p className="text-sm text-slate-600 line-clamp-2 mb-3">{report.description}</p>
                        )}
                        <div className="flex items-center gap-3 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            Priority: <span className="font-semibold text-emerald-600">{report.priority}</span>
                          </span>
                          <span>•</span>
                          <span>{report.tracking_id}</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-center gap-2 shrink-0">
                        <Button
                          size="lg"
                          variant={votedReports.has(report.id) ? "outline" : "default"}
                          className={`h-12 w-12 p-0 rounded-full ${
                            votedReports.has(report.id) 
                              ? 'bg-slate-100 text-slate-400 cursor-not-allowed hover:bg-slate-100' 
                              : 'bg-emerald-600 hover:bg-emerald-700'
                          }`}
                          onClick={() => handleVote(report.id)}
                          disabled={votedReports.has(report.id)}
                        >
                          <ThumbsUp size={20} className={votedReports.has(report.id) ? 'fill-slate-400' : 'fill-white'} />
                        </Button>
                        <div className="text-center">
                          <div className="text-lg font-bold text-emerald-600">
                            {report.votes || 0}
                          </div>
                          <div className="text-xs text-slate-500">votes</div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Report Status Modal */}
      <ReportStatusModal 
        report={selectedReport}
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
      />
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-6 text-center">
      <div className="text-3xl text-emerald-600">{value}</div>
      <div className="text-sm text-slate-600">{label}</div>
    </div>
  );
}

function ReportCard({ report, onClick }: { report: any; onClick: () => void }) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Submitted': return 'bg-slate-200 text-slate-700';
      case 'Under Review': return 'bg-blue-200 text-blue-700';
      case 'In Progress': return 'bg-yellow-200 text-yellow-700';
      case 'Resolved': return 'bg-green-200 text-green-700';
      case 'Verified': return 'bg-emerald-200 text-emerald-700';
      case 'Closed': return 'bg-slate-300 text-slate-800';
      default: return 'bg-slate-200 text-slate-700';
    }
  };

  const isVerifiedOrClosed = report.status === 'Verified';

  return (
    <div 
      className="bg-white border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
      onClick={onClick}
    >
      <div className="mb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <h3 className="text-sm line-clamp-1">{report.title}</h3>
            <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
              <MapPin size={12} />
              <span className="truncate">{report.location}</span>
            </p>
          </div>
          {isVerifiedOrClosed && (
            <div className="bg-emerald-500 rounded-full p-1 shrink-0">
              <CheckCircle size={16} className="text-white" />
            </div>
          )}
        </div>
      </div>
      <Badge className={`text-xs w-full justify-center ${getStatusColor(report.status)}`}>
        {report.status}
      </Badge>
      
      {/* Progress Steps */}
      <div className="flex items-center gap-1 mt-3">
        {[1, 2, 3, 4, 5].map((step) => (
          <div
            key={step}
            className={`h-2 flex-1 rounded ${
              step <= report.step ? 'bg-emerald-500' : 'bg-slate-200'
            }`}
          />
        ))}
      </div>
      <p className="text-xs text-slate-500 mt-2 text-center">Step {report.step}/5</p>
    </div>
  );
}