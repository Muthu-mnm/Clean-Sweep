import { useState, useEffect, useRef } from 'react';
import { MapPin, Clock, CheckCircle, AlertCircle, Navigation, Phone, Camera, X } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { apiClient } from '../api/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { toast } from 'sonner';

interface Assignment {
  id: number;
  title: string;
  location: string;
  priority: number;
  priorityLabel: 'Critical' | 'High' | 'Medium' | 'Low';
  assignedTime: string;
  category: string;
  status: string;
  imageUrl?: string;
  description?: string;
  reportId: number;
}

export function WorkerDashboard() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [completedCount, setCompletedCount] = useState(0);
  const [workerId, setWorkerId] = useState<number>(1); // Default to Team A
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [locationData, setLocationData] = useState<{ latitude: number; longitude: number } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Fetch assigned reports from backend
  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const data = await apiClient.getReports('In Progress');
        const formattedAssignments: Assignment[] = data.reports.map((report: any) => {
          let priorityLabel: 'Critical' | 'High' | 'Medium' | 'Low';
          const priority = report.priority || 50;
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
            assignedTime: getTimeAgo(new Date(report.updated_at || report.created_at)),
            category: report.category.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()),
            status: report.status,
            imageUrl: report.image_url,
            description: report.description,
            reportId: report.id
          };
        });
        setAssignments(formattedAssignments);
        console.log('Fetched worker assignments:', formattedAssignments);
      } catch (error) {
        console.error('Failed to fetch assignments:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAssignments();
    
    // Poll for new assignments every 10 seconds
    const interval = setInterval(fetchAssignments, 10000);
    return () => clearInterval(interval);
  }, []);

  const getTimeAgo = (date: Date) => {
    const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
    if (minutes < 60) return `${minutes} min${minutes !== 1 ? 's' : ''} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days !== 1 ? 's' : ''} ago`;
  };

  const markAsCompleted = async (assignmentId: number) => {
    // Open camera for proof
    setSelectedTaskId(assignmentId);
    setIsCameraOpen(true);
    startCamera();
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' }, 
        audio: false 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
      }
    } catch (error) {
      console.error('Failed to access camera:', error);
      alert('Unable to access camera. Please enable camera permissions.');
      setIsCameraOpen(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        const imageData = canvas.toDataURL('image/jpeg');
        setCapturedImage(imageData);
        stopCamera();
        
        // Get geolocation
        getGeolocation();
      }
    }
  };

  const getGeolocation = () => {
    setIsProcessing(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocationData({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
          setIsProcessing(false);
        },
        (error) => {
          console.error('Geolocation error:', error);
          alert('Unable to get location. Please enable location services.');
          setIsProcessing(false);
          // Reset
          setCapturedImage(null);
          setIsCameraOpen(false);
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
      setIsProcessing(false);
      setCapturedImage(null);
      setIsCameraOpen(false);
    }
  };

  const submitCompletion = async () => {
    if (!selectedTaskId || !capturedImage || !locationData) {
      alert('Missing proof image or location data');
      return;
    }

    setIsProcessing(true);
    try {
      console.log('Submitting task completion for:', selectedTaskId);
      console.log('Location:', locationData);
      console.log('Image size:', capturedImage.length, 'bytes');
      
      // Update report with completion proof
      const result = await apiClient.updateReport(selectedTaskId, { 
        status: 'Resolved', 
        step: 4,
        completion_image: capturedImage,
        completion_latitude: locationData.latitude,
        completion_longitude: locationData.longitude
      });
      
      console.log('Completion response:', result);
      
      setAssignments(prev => prev.filter(a => a.id !== selectedTaskId));
      setCompletedCount(prev => prev + 1);
      
      // Reset states
      setCapturedImage(null);
      setLocationData(null);
      setSelectedTaskId(null);
      setIsCameraOpen(false);
      
      toast.success('Task Completed!', {
        description: 'The task has been submitted for verification.',
        duration: 4000
      });
    } catch (error: any) {
      console.error('Failed to submit completion:', error);
      const errorMessage = error.message || 'Unknown error';
      toast.error('Task Completion Failed', {
        description: `${errorMessage}. Please ensure the backend server is running.`,
        duration: 6000
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const cancelCamera = () => {
    stopCamera();
    setCapturedImage(null);
    setLocationData(null);
    setSelectedTaskId(null);
    setIsCameraOpen(false);
  };

  const retakePhoto = () => {
    setCapturedImage(null);
    setLocationData(null);
    startCamera();
  };

  const getPriorityColor = (label: string) => {
    switch (label) {
      case 'Critical': return 'bg-red-200 text-red-800 border-red-300';
      case 'High': return 'bg-orange-200 text-orange-800 border-orange-300';
      case 'Medium': return 'bg-yellow-200 text-yellow-800 border-yellow-300';
      case 'Low': return 'bg-green-200 text-green-800 border-green-300';
      default: return 'bg-slate-200 text-slate-800';
    }
  };

  const openMap = (location: string) => {
    const encodedLocation = encodeURIComponent(location);
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodedLocation}`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-2xl text-emerald-600 font-bold">{assignments.length}</div>
          <div className="text-sm text-slate-600">Active Tasks</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-2xl text-blue-600 font-bold">{completedCount}</div>
          <div className="text-sm text-slate-600">Completed Today</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-2xl text-orange-600 font-bold">
            {assignments.filter(a => a.priorityLabel === 'Critical' || a.priorityLabel === 'High').length}
          </div>
          <div className="text-sm text-slate-600">High Priority</div>
        </div>
      </div>

      {/* Task List */}
      <div>
        <h2 className="text-xl mb-4 flex items-center gap-2">
          <AlertCircle size={24} className="text-emerald-600" />
          My Assigned Tasks
        </h2>

        {loading ? (
          <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
            <div className="animate-spin inline-block w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full mb-3"></div>
            <p className="text-slate-500">Loading assignments...</p>
          </div>
        ) : assignments.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
            <CheckCircle size={48} className="text-emerald-600 mx-auto mb-3" />
            <p className="text-slate-500 text-lg mb-2">No active assignments</p>
            <p className="text-sm text-slate-400">New tasks will appear here when assigned by officials</p>
          </div>
        ) : (
          <div className="space-y-4">
            {assignments.map((assignment) => (
              <div key={assignment.id} className="bg-white border-2 border-slate-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start gap-3 mb-3">
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="text-lg font-medium">{assignment.title}</h3>
                      <Badge className={`text-xs shrink-0 ${getPriorityColor(assignment.priorityLabel)}`}>
                        {assignment.priorityLabel}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 flex items-center gap-1 mb-1">
                      <MapPin size={14} />
                      {assignment.location}
                    </p>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock size={12} />
                      Assigned {assignment.assignedTime}
                    </p>
                  </div>
                </div>

                {/* Image if available */}
                {assignment.imageUrl && (
                  <div className="mb-3">
                    <img 
                      src={assignment.imageUrl} 
                      alt={assignment.title}
                      className="w-full h-48 object-cover rounded-lg"
                    />
                  </div>
                )}

                {/* Description */}
                {assignment.description && (
                  <p className="text-sm text-slate-700 mb-3 bg-slate-50 p-3 rounded">
                    {assignment.description}
                  </p>
                )}

                {/* Task Details */}
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="bg-slate-50 rounded p-2 text-center">
                    <div className="text-lg text-emerald-600 font-bold">{assignment.priority}</div>
                    <div className="text-xs text-slate-600">Priority Score</div>
                  </div>
                  <div className="bg-slate-50 rounded p-2 text-center">
                    <div className="text-sm text-slate-900 mt-1">{assignment.category}</div>
                    <div className="text-xs text-slate-600">Category</div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="flex-1"
                    onClick={() => openMap(assignment.location)}
                  >
                    <Navigation size={14} className="mr-1" />
                    Navigate
                  </Button>
                  <Button 
                    size="sm" 
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                    onClick={() => markAsCompleted(assignment.id)}
                  >
                    <CheckCircle size={14} className="mr-1" />
                    Mark Complete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Help Section */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Phone size={20} className="text-blue-600 mt-0.5" />
          <div>
            <p className="text-sm text-blue-900 font-medium mb-1">Need Help?</p>
            <p className="text-xs text-blue-700">Contact supervisor: +1 (555) 123-4567</p>
          </div>
        </div>
      </div>

      {/* Camera Modal */}
      <Dialog open={isCameraOpen} onOpenChange={(open) => !open && cancelCamera()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Take Completion Proof</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {!capturedImage ? (
              <>
                <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={capturePhoto}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                  >
                    <Camera size={16} className="mr-2" />
                    Capture Photo
                  </Button>
                  <Button
                    onClick={cancelCamera}
                    variant="outline"
                  >
                    <X size={16} />
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-3">
                  <div className="relative bg-black rounded-lg overflow-hidden">
                    <img src={capturedImage} alt="Captured proof" className="w-full" />
                  </div>
                  
                  {locationData && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded p-3">
                      <p className="text-xs text-emerald-800 font-medium flex items-center gap-1">
                        <MapPin size={12} />
                        Location captured
                      </p>
                      <p className="text-xs text-emerald-600 mt-1">
                        {locationData.latitude.toFixed(6)}, {locationData.longitude.toFixed(6)}
                      </p>
                    </div>
                  )}
                  
                  {isProcessing && (
                    <div className="text-center">
                      <div className="animate-spin inline-block w-6 h-6 border-4 border-emerald-600 border-t-transparent rounded-full"></div>
                      <p className="text-xs text-slate-500 mt-2">Getting location...</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={submitCompletion}
                    disabled={!locationData || isProcessing}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                  >
                    <CheckCircle size={16} className="mr-2" />
                    Submit
                  </Button>
                  <Button
                    onClick={retakePhoto}
                    variant="outline"
                    disabled={isProcessing}
                  >
                    <Camera size={16} className="mr-2" />
                    Retake
                  </Button>
                </div>
              </>
            )}
          </div>
          
          {/* Hidden canvas for image capture */}
          <canvas ref={canvasRef} style={{ display: 'none' }} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
