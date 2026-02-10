import { TrendingUp, AlertTriangle, Route, MapPin, Clock, Users, Zap, CheckCircle, XCircle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { PriorityScoreInfo } from './PriorityScoreInfo';
import { Report } from '../App';
import { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { toast } from 'sonner';

interface Complaint {
  id: number;
  title: string;
  location: string;
  priority: number;
  priorityLabel: 'Critical' | 'High' | 'Medium' | 'Low';
  reportedTime: string;
  category: string;
  status: string;
  coordinates: { lat: number; lng: number };
  imageUrl?: string;
  description?: string;
}

interface OfficialsDashboardProps {
  reports: Report[];
  onUpdateReport: React.Dispatch<React.SetStateAction<Report[]>>;
}

export function OfficialsDashboard({ reports, onUpdateReport }: OfficialsDashboardProps) {
  const [backendReports, setBackendReports] = useState<any[]>([]);
  const [resolvedReports, setResolvedReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingResolved, setLoadingResolved] = useState(true);
  const [isWorkerDialogOpen, setIsWorkerDialogOpen] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState<number | null>(null);
  const [selectedWorkerId, setSelectedWorkerId] = useState<number>(1);

  // Sample workers list
  const workers = [
    { id: 1, name: 'Team A - Hazardous Waste', specialization: 'Hazardous Materials' },
    { id: 2, name: 'Team B - General Cleaning', specialization: 'General Waste' },
    { id: 3, name: 'Team C - Recycling', specialization: 'Recyclables' },
    { id: 4, name: 'Team D - Illegal Dumping', specialization: 'Large Items' },
    { id: 5, name: 'Team E - Emergency Response', specialization: 'Critical Priority' }
  ];

  // Helper function to calculate time ago
  const getTimeAgo = (date: Date) => {
    const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
    if (minutes < 60) return `${minutes} min${minutes !== 1 ? 's' : ''} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days !== 1 ? 's' : ''} ago`;
  };

  // Fetch reports from backend on mount
  useEffect(() => {
    const fetchReports = async () => {
      try {
        const data = await apiClient.getReports('Under Review');
        setBackendReports(data.reports || []);
        console.log('Fetched reports from backend:', data.reports);
      } catch (error) {
        console.error('Failed to fetch reports from backend:', error);
      } finally {
        setLoading(false);
      }
    };

    const fetchResolved = async () => {
      try {
        const data = await apiClient.getReports('Resolved');
        setResolvedReports(data.reports || []);
        console.log('Fetched resolved reports:', data.reports);
      } catch (error) {
        console.error('Failed to fetch resolved reports:', error);
      } finally {
        setLoadingResolved(false);
      }
    };

    fetchReports();
    fetchResolved();
  }, []);

  // Convert backend reports to complaints with priority
  const userComplaints: Complaint[] = backendReports
    .map((report) => {
      // Calculate priority based on category and time
      let priority = report.priority || 50;
      const reportDate = new Date(report.created_at);
      const hoursAgo = Math.floor((Date.now() - reportDate.getTime()) / (1000 * 60 * 60));
      
      let priorityLabel: 'Critical' | 'High' | 'Medium' | 'Low';
      if (priority >= 85) priorityLabel = 'Critical';
      else if (priority >= 70) priorityLabel = 'High';
      else if (priority >= 50) priorityLabel = 'Medium';
      else priorityLabel = 'Low';
      
      return {
        id: report.id,
        title: report.title,
        location: report.location,
        priority,
        priorityLabel,
        reportedTime: getTimeAgo(reportDate),
        category: report.category.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()),
        status: 'Pending',
        coordinates: { lat: 40.7128, lng: -74.0060 },
        imageUrl: report.image_url,
        description: report.description
      };
    })
    .sort((a, b) => b.priority - a.priority);

  const openWorkerDialog = (complaintId: number) => {
    setSelectedReportId(complaintId);
    setSelectedWorkerId(1); // Default to first worker
    setIsWorkerDialogOpen(true);
  };

  const assignWorker = async () => {
    if (!selectedReportId || !selectedWorkerId) return;
    
    try {
      console.log('Attempting to assign worker', selectedWorkerId, 'to report:', selectedReportId);
      
      // Update in backend with worker assignment
      const result = await apiClient.updateReport(selectedReportId, { 
        status: 'In Progress', 
        step: 3,
        assigned_worker_id: selectedWorkerId 
      });
      console.log('Backend response:', result);
      
      // Update local state
      onUpdateReport(prev => prev.map(report => 
        report.id === selectedReportId 
          ? { ...report, status: 'In Progress', step: 3 }
          : report
      ));
      
      // Remove from backend reports to update the UI
      setBackendReports(prev => prev.filter(r => r.id !== selectedReportId));
      
      // Close dialog
      setIsWorkerDialogOpen(false);
      setSelectedReportId(null);
      
      const workerName = workers.find(w => w.id === selectedWorkerId)?.name || 'Worker';
      toast.success(`Worker Assigned Successfully!`, {
        description: `Task assigned to ${workerName}. Now visible in Worker Portal.`,
        duration: 5000
      });
    } catch (error: any) {
      console.error('Failed to assign worker:', error);
      const errorMessage = error.message || 'Unknown error occurred';
      toast.error('Failed to Assign Worker', {
        description: `${errorMessage}. Please ensure the backend server is running.`,
        duration: 6000
      });
    }
  };

  const rejectReport = async (complaintId: number) => {
    if (confirm('Are you sure you want to reject this report?')) {
      try {
        // Delete from backend
        await apiClient.deleteReport(complaintId);
        console.log('Rejected and deleted report:', complaintId);
        
        // Update local state
        onUpdateReport(prev => prev.filter(report => report.id !== complaintId));
        
        // Remove from backend reports
        setBackendReports(prev => prev.filter(r => r.id !== complaintId));
        
        toast.success('Report Rejected', {
          description: 'The report has been rejected and removed from the system.',
          duration: 4000
        });
      } catch (error) {
        console.error('Failed to reject report:', error);
        toast.error('Failed to Reject Report', {
          description: 'Unable to reject the report. Please try again.',
          duration: 5000
        });
      }
    }
  };

  const verifyReport = async (reportId: number) => {
    try {
      // Update to Verified status (final step)
      await apiClient.updateReport(reportId, { status: 'Verified', step: 5 });
      console.log('Verified and closed report:', reportId);
      
      // Remove from resolved reports
      setResolvedReports(prev => prev.filter(r => r.id !== reportId));
      
      toast.success('Report Verified!', {
        description: 'The report has been verified and closed successfully.',
        duration: 4000
      });
    } catch (error) {
      console.error('Failed to verify report:', error);
      toast.error('Verification Failed', {
        description: 'Unable to verify the report. Please try again.',
        duration: 5000
      });
    }
  };

  const rejectVerification = async (reportId: number) => {
    if (confirm('Reject this verification? The report will be sent back to the worker.')) {
      try {
        // Send back to In Progress status
        await apiClient.updateReport(reportId, { status: 'In Progress', step: 3 });
        console.log('Rejected verification for report:', reportId);
        
        // Remove from resolved reports
        setResolvedReports(prev => prev.filter(r => r.id !== reportId));
        
        toast.warning('Verification Rejected', {
          description: 'The report has been sent back to the worker for corrections.',
          duration: 4000
        });
      } catch (error) {
        console.error('Failed to reject verification:', error);
        toast.error('Action Failed', {
          description: 'Unable to reject verification. Please try again.',
          duration: 5000
        });
      }
    }
  };

  // Only show user-submitted reports (no demo data)
  const allComplaints = userComplaints;

  // Analytics data
  const frequentCleaningAreas = [
    { area: 'Central Station', frequency: 'Daily', lastCleaned: '2h ago', trend: 'increasing' },
    { area: 'Park Street', frequency: '2x Daily', lastCleaned: '4h ago', trend: 'stable' },
    { area: 'Market District', frequency: 'Daily', lastCleaned: '6h ago', trend: 'increasing' }
  ];

  const neglectedAreas = [
    { area: 'Industrial Zone B', daysSince: 12, riskLevel: 'High', complaints: 8 },
    { area: 'Warehouse District', daysSince: 8, riskLevel: 'Medium', complaints: 5 },
    { area: 'Old Town Alley', daysSince: 6, riskLevel: 'Medium', complaints: 3 }
  ];

  const getPriorityColor = (label: string) => {
    switch (label) {
      case 'Critical': return 'bg-red-200 text-red-800 border-red-300';
      case 'High': return 'bg-orange-200 text-orange-800 border-orange-300';
      case 'Medium': return 'bg-yellow-200 text-yellow-800 border-yellow-300';
      case 'Low': return 'bg-green-200 text-green-800 border-green-300';
      default: return 'bg-slate-200 text-slate-800';
    }
  };

  const optimizeRoute = () => {
    // In production, this would call a route optimization algorithm
    alert('Generating optimized route for top 5 priority complaints...\n\nRoute optimization considers:\n- Priority scores\n- Geographic proximity\n- Worker availability\n- Estimated completion time');
  };

  return (
    <div className="h-full flex flex-col">
      <Tabs defaultValue="priority" className="h-full flex flex-col">
        <TabsList className="w-full grid grid-cols-4 mx-4 mt-3 bg-slate-100 rounded-full p-1 h-auto">
          <TabsTrigger 
            value="priority" 
            className="text-xs font-medium rounded-full data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-md hover:bg-slate-200 data-[state=active]:hover:bg-slate-50 data-[state=inactive]:bg-transparent data-[state=inactive]:text-slate-600 transition-all duration-200 py-2 px-3 border-0 cursor-pointer"
          >
            Priority Queue
          </TabsTrigger>
          <TabsTrigger 
            value="verification" 
            className="text-xs font-medium rounded-full data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-md hover:bg-slate-200 data-[state=active]:hover:bg-slate-50 data-[state=inactive]:bg-transparent data-[state=inactive]:text-slate-600 transition-all duration-200 py-2 px-3 border-0 cursor-pointer"
          >
            Verification
          </TabsTrigger>
          <TabsTrigger 
            value="analytics" 
            className="text-xs font-medium rounded-full data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-md hover:bg-slate-200 data-[state=active]:hover:bg-slate-50 data-[state=inactive]:bg-transparent data-[state=inactive]:text-slate-600 transition-all duration-200 py-2 px-3 border-0 cursor-pointer"
          >
            Analytics
          </TabsTrigger>
          <TabsTrigger 
            value="insights" 
            className="text-xs font-medium rounded-full data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-md hover:bg-slate-200 data-[state=active]:hover:bg-slate-50 data-[state=inactive]:bg-transparent data-[state=inactive]:text-slate-600 transition-all duration-200 py-2 px-3 border-0 cursor-pointer"
          >
            Insights
          </TabsTrigger>
        </TabsList>

        {/* Priority Queue Tab */}
        <TabsContent value="priority" className="flex-1 px-4 mt-2 overflow-y-auto">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap size={16} className="text-orange-600" />
              <div>
                <h2 className="text-sm">Complaint Priority Queue</h2>
                <p className="text-xs text-slate-500">{backendReports.length} reports under review</p>
              </div>
            </div>
            <Button size="sm" onClick={optimizeRoute} className="bg-emerald-600 hover:bg-emerald-700 gap-1">
              <Route size={14} />
              Optimize Route
            </Button>
          </div>

          {/* Priority Info */}
          <PriorityScoreInfo />

          {/* Complaint Cards */}
          <div className="space-y-3 pb-4">
            {loading ? (
              <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
                <div className="animate-spin inline-block w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full mb-3"></div>
                <p className="text-slate-500">Loading reports from backend...</p>
              </div>
            ) : allComplaints.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
                <p className="text-slate-500">No reports under review</p>
              </div>
            ) : (
              allComplaints.map((complaint, index) => (
                <div key={complaint.id} className="bg-white border-2 border-slate-200 rounded-lg p-3 shadow-sm">
                  <div className="flex items-start gap-2 mb-2">
                    <div className="bg-slate-800 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs shrink-0">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="text-sm line-clamp-1">{complaint.title}</h3>
                        <Badge className={`text-xs shrink-0 ${getPriorityColor(complaint.priorityLabel)}`}>
                          {complaint.priorityLabel}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin size={10} />
                        {complaint.location}
                      </p>
                    </div>
                  </div>

                  {/* Show image if available */}
                  {complaint.imageUrl && (
                    <div className="mb-2">
                      <img 
                        src={complaint.imageUrl} 
                        alt={complaint.title}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                    </div>
                  )}

                  {/* Show description if available */}
                  {complaint.description && (
                    <p className="text-xs text-slate-600 mb-2 line-clamp-2">
                      {complaint.description}
                    </p>
                  )}

                  <div className="grid grid-cols-3 gap-2 text-xs mb-2">
                    <div className="bg-slate-50 rounded p-2 text-center">
                      <div className="text-lg text-emerald-600">{complaint.priority}</div>
                      <div className="text-slate-600">Score</div>
                    </div>
                    <div className="bg-slate-50 rounded p-2 text-center">
                      <div className="text-xs text-slate-900 mt-1">{complaint.category}</div>
                      <div className="text-slate-600">Type</div>
                    </div>
                    <div className="bg-slate-50 rounded p-2 text-center">
                      <Clock size={12} className="mx-auto text-slate-600" />
                      <div className="text-slate-600 mt-1">{complaint.reportedTime}</div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                      onClick={() => openWorkerDialog(complaint.id)}
                    >
                      <CheckCircle size={14} className="mr-1" />
                      Assign Worker
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => rejectReport(complaint.id)}
                    >
                      <XCircle size={14} />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </TabsContent>

        {/* Verification Tab */}
        <TabsContent value="verification" className="flex-1 px-4 mt-2 overflow-y-auto">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle size={16} className="text-emerald-600" />
              <div>
                <h2 className="text-sm">Verification Queue</h2>
                <p className="text-xs text-slate-500">{resolvedReports.length} reports awaiting verification</p>
              </div>
            </div>
          </div>
          <div className="space-y-2 pb-4">
            {loadingResolved ? (
              <div className="bg-white border border-slate-200 rounded-lg p-6 text-center">
                <div className="animate-spin inline-block w-6 h-6 border-4 border-emerald-600 border-t-transparent rounded-full mb-2"></div>
                <p className="text-xs text-slate-500">Loading...</p>
              </div>
            ) : resolvedReports.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-lg p-6 text-center">
                <p className="text-xs text-slate-500">No reports awaiting verification</p>
              </div>
            ) : (
              resolvedReports.map((report, index) => {
                let priorityLabel: 'Critical' | 'High' | 'Medium' | 'Low';
                const priority = report.priority || 50;
                if (priority >= 85) priorityLabel = 'Critical';
                else if (priority >= 70) priorityLabel = 'High';
                else if (priority >= 50) priorityLabel = 'Medium';
                else priorityLabel = 'Low';

                return (
                  <div key={report.id} className="bg-white border border-emerald-200 rounded-lg p-2 shadow-sm">
                    <div className="flex items-start gap-2 mb-1.5">
                      <div className="bg-emerald-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-xs font-medium line-clamp-1">{report.title}</h3>
                          <Badge className={`text-xs shrink-0 ${getPriorityColor(priorityLabel)}`}>
                            {priorityLabel}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <MapPin size={10} />
                          <span className="truncate">{report.location}</span>
                        </p>
                      </div>
                    </div>

                    {report.image_url && (
                      <div className="mb-1.5">
                        <p className="text-xs text-slate-600 mb-1">Original Report:</p>
                        <img 
                          src={report.image_url} 
                          alt={report.title}
                          className="w-full h-24 object-cover rounded border border-slate-200"
                        />
                      </div>
                    )}

                    {report.completion_image && (
                      <div className="mb-1.5">
                        <p className="text-xs text-emerald-700 font-medium mb-1">✓ Completion Proof:</p>
                        <img 
                          src={report.completion_image} 
                          alt="Completion proof"
                          className="w-full h-32 object-cover rounded border-2 border-emerald-300"
                        />
                        {report.completion_latitude && report.completion_longitude && (
                          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                            <MapPin size={10} className="text-emerald-600" />
                            Location verified: {report.completion_latitude.toFixed(6)}, {report.completion_longitude.toFixed(6)}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="bg-emerald-50 border border-emerald-200 rounded p-1.5 mb-1.5">
                      <p className="text-xs text-emerald-800">
                        ✓ Completed {getTimeAgo(new Date(report.updated_at || report.created_at))}
                      </p>
                    </div>

                    <div className="flex gap-1.5">
                      <Button 
                        size="sm" 
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 h-8 text-xs"
                        onClick={() => verifyReport(report.id)}
                      >
                        <CheckCircle size={12} className="mr-1" />
                        Verify
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="flex-1 border-red-300 text-red-600 hover:bg-red-50 h-8 text-xs"
                        onClick={() => rejectVerification(report.id)}
                      >
                        <XCircle size={12} className="mr-1" />
                        Reject
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="flex-1 px-4 mt-2 overflow-y-auto">
          <div className="space-y-3">
            {/* Frequently Cleaned Areas */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp size={16} className="text-emerald-600" />
                <h2 className="text-sm">Frequently Cleaned Areas</h2>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                {frequentCleaningAreas.map((area, index) => (
                  <div
                    key={area.area}
                    className={`p-3 ${index !== frequentCleaningAreas.length - 1 ? 'border-b border-slate-200' : ''}`}
                  >
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="text-sm">{area.area}</h3>
                      <Badge className="text-xs bg-emerald-100 text-emerald-700">
                        {area.frequency}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Last cleaned: {area.lastCleaned}</span>
                      <span className={`${area.trend === 'increasing' ? 'text-orange-600' : 'text-emerald-600'}`}>
                        {area.trend === 'increasing' ? '↑ Increasing' : '→ Stable'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Neglected Areas */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle size={16} className="text-orange-600" />
                <h2 className="text-sm">Areas Requiring Attention</h2>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                {neglectedAreas.map((area, index) => (
                  <div
                    key={area.area}
                    className={`p-3 ${index !== neglectedAreas.length - 1 ? 'border-b border-slate-200' : ''}`}
                  >
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="text-sm">{area.area}</h3>
                      <Badge className={`text-xs ${
                        area.riskLevel === 'High' 
                          ? 'bg-red-100 text-red-700' 
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {area.riskLevel} Risk
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <div className="text-xs">
                        <span className="text-slate-600">Not cleaned:</span>
                        <span className="text-orange-600 ml-1">{area.daysSince} days</span>
                      </div>
                      <div className="text-xs">
                        <span className="text-slate-600">Complaints:</span>
                        <span className="text-red-600 ml-1">{area.complaints}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Predictive Alert */}
            <div className="bg-orange-50 border-2 border-orange-300 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <AlertTriangle size={16} className="text-orange-600 mt-0.5" />
                <div>
                  <h3 className="text-sm text-orange-900 mb-1">⚠️ Predictive Alert</h3>
                  <p className="text-xs text-orange-800">
                    <strong>Industrial Zone B</strong> is predicted to reach critical status within 48 hours 
                    if not addressed. Recommend immediate task assignment.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Insights Tab */}
        <TabsContent value="insights" className="flex-1 px-4 mt-2 overflow-y-auto">
          <div className="space-y-3">
            {/* AI Insights */}
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <Route size={16} className="text-purple-600" />
                <h2 className="text-sm text-purple-900">AI Task Assignment Insights</h2>
              </div>
              <div className="space-y-2 text-xs text-slate-700">
                <div className="flex items-start gap-2">
                  <span className="text-purple-600">•</span>
                  <p><strong>Route Efficiency:</strong> Combining complaints #1, #2, and #3 reduces travel time by 35%</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-purple-600">•</span>
                  <p><strong>Worker Allocation:</strong> Team A specializes in hazardous waste - assign complaint #1</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-purple-600">•</span>
                  <p><strong>Time Prediction:</strong> Peak complaint hours: 8-10 AM and 5-7 PM</p>
                </div>
              </div>
            </div>

            {/* Resource Allocation */}
            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <h3 className="text-sm mb-3 flex items-center gap-2">
                <Users size={14} className="text-emerald-600" />
                Optimal Resource Allocation
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">Critical Priority Zone</span>
                  <span className="text-slate-900">3 teams recommended</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-red-500" style={{ width: '75%' }} />
                </div>

                <div className="flex items-center justify-between text-xs mt-3">
                  <span className="text-slate-600">High Priority Zone</span>
                  <span className="text-slate-900">2 teams recommended</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-orange-500" style={{ width: '50%' }} />
                </div>

                <div className="flex items-center justify-between text-xs mt-3">
                  <span className="text-slate-600">Medium Priority Zone</span>
                  <span className="text-slate-900">1 team recommended</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-yellow-500" style={{ width: '25%' }} />
                </div>
              </div>
            </div>

            {/* Performance Metrics */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-center">
                <div className="text-2xl text-emerald-600">23%</div>
                <div className="text-xs text-slate-600 mt-1">Route Optimization Gain</div>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                <div className="text-2xl text-blue-600">4.2h</div>
                <div className="text-xs text-slate-600 mt-1">Avg Response Time</div>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-center">
                <div className="text-2xl text-purple-600">89%</div>
                <div className="text-xs text-slate-600 mt-1">Resolution Rate</div>
              </div>
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-center">
                <div className="text-2xl text-orange-600">12</div>
                <div className="text-xs text-slate-600 mt-1">Pending Critical</div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Worker Selection Dialog */}
      <Dialog open={isWorkerDialogOpen} onOpenChange={setIsWorkerDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Worker Team</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-3 py-4">
            <p className="text-sm text-slate-600">Select a team to handle this task:</p>
            
            <div className="space-y-2">
              {workers.map((worker) => (
                <div
                  key={worker.id}
                  onClick={() => setSelectedWorkerId(worker.id)}
                  className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedWorkerId === worker.id
                      ? 'border-emerald-600 bg-emerald-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-4 h-4 rounded-full border-2 ${
                      selectedWorkerId === worker.id
                        ? 'border-emerald-600 bg-emerald-600'
                        : 'border-slate-300'
                    }`}>
                      {selectedWorkerId === worker.id && (
                        <div className="w-full h-full flex items-center justify-center">
                          <CheckCircle size={12} className="text-white" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">{worker.name}</div>
                      <div className="text-xs text-slate-500">{worker.specialization}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsWorkerDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={assignWorker}
            >
              <CheckCircle size={16} className="mr-2" />
              Assign Task
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}