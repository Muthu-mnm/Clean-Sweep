import { useState, useRef } from 'react';
import { Camera, MapPin, Sparkles, Radio, Send, Info, CheckCircle, Copy, Link2, ExternalLink } from 'lucide-react';
import { Button } from './ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';
import { Report } from '../App';
import { apiClient } from '../api/client';
import { toast } from 'sonner';

interface ReportScreenProps {
  onSubmit: (report: Omit<Report, 'id' | 'timestamp' | 'status' | 'step'>) => void;
}

export function ReportScreen({ onSubmit }: ReportScreenProps) {
  const [expandedSection, setExpandedSection] = useState<string | null>('photo');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [location, setLocation] = useState('40.7128° N, 74.0060° W');
  const [isEditingLocation, setIsEditingLocation] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [trackingId, setTrackingId] = useState('');
  const [trackingLink, setTrackingLink] = useState('');
  const [linkCopied, setLinkCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const categories = [
    'Waste Overflow',
    'Illegal Dumping',
    'Overflowing Bin',
    'Litter',
    'Hazardous Waste',
    'Other'
  ];

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const analyzeImage = (imageData: string) => {
    setIsAnalyzing(true);
    setAiSuggestion('');

    // Simulate AI analysis with a delay
    setTimeout(() => {
      // Simple keyword-based detection simulation
      // In a real app, this would call an AI API like Google Vision, AWS Rekognition, or a custom model
      const detectionResults = [
        { keywords: ['trash', 'garbage', 'waste'], category: 'Waste Overflow', confidence: 0.85 },
        { keywords: ['dump', 'pile'], category: 'Illegal Dumping', confidence: 0.90 },
        { keywords: ['bin', 'container', 'full'], category: 'Overflowing Bin', confidence: 0.88 },
        { keywords: ['litter', 'scattered'], category: 'Litter', confidence: 0.82 },
        { keywords: ['hazard', 'chemical', 'danger'], category: 'Hazardous Waste', confidence: 0.95 },
      ];

      // Randomly select a category for demo purposes
      const randomResult = detectionResults[Math.floor(Math.random() * detectionResults.length)];

      setAiSuggestion(randomResult.category);
      setSelectedCategory(randomResult.category);
      setIsAnalyzing(false);

      // Auto-expand category section to show the AI suggestion
      setExpandedSection('category');
    }, 2000); // 2 second delay to simulate API call
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target?.files?.[0];
    if (file) {
      setSelectedFile(file);

      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageData = reader.result as string;
        setPreviewUrl(imageData);
        // Trigger AI analysis
        analyzeImage(imageData);
      };
      reader.readAsDataURL(file);
    }
  };

  const openCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      setStream(mediaStream);
      setShowCamera(true);

      // Wait for video element to be ready
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      }, 100);
    } catch (error) {
      console.error('Error accessing camera:', error);
      // Fallback to file input for mobile
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.capture = 'environment';
      input.onchange = (e) => {
        const file = (e.target as HTMLInputElement)?.files?.[0];
        if (file) {
          setSelectedFile(file);
          const reader = new FileReader();
          reader.onloadend = () => {
            const imageData = reader.result as string;
            setPreviewUrl(imageData);
            analyzeImage(imageData);
          };
          reader.readAsDataURL(file);
        }
      };
      input.click();
    }
  };

  const closeCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track: MediaStreamTrack) => track.stop());
      setStream(null);
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob((blob: Blob | null) => {
          if (blob) {
            const file = new File([blob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' });
            setSelectedFile(file);

            const reader = new FileReader();
            reader.onloadend = () => {
              const imageData = reader.result as string;
              setPreviewUrl(imageData);
              analyzeImage(imageData);
            };
            reader.readAsDataURL(file);

            closeCamera();
          }
        }, 'image/jpeg', 0.95);
      }
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const generateTrackingId = () => {
    // Generate a unique tracking ID (format: CS-YYYYMMDD-XXXX)
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    return `CS-${dateStr}-${randomNum}`;
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      alert('Please upload a photo');
      return;
    }
    if (!selectedCategory) {
      alert('Please select or specify a category');
      return;
    }
    if (selectedCategory === 'Other' && !customCategory.trim()) {
      alert('Please specify the issue type');
      return;
    }

    // Use custom category if "Other" is selected, otherwise use the selected category
    const finalCategory = selectedCategory === 'Other' ? customCategory.trim() : selectedCategory;

    // Generate tracking ID and link
    const newTrackingId = generateTrackingId();
    const baseUrl = window.location.origin;
    const newTrackingLink = `${baseUrl}/track/${newTrackingId}`;

    setTrackingId(newTrackingId);
    setTrackingLink(newTrackingLink);

    // Save to backend database
    try {
      await apiClient.createReport({
        title: finalCategory,
        description: description || '',
        location: location,
        category: finalCategory.toLowerCase().replace(/\s+/g, '_'),
        image_url: previewUrl || null,
        tracking_id: newTrackingId,
      });
      console.log('Report saved to backend successfully');

      toast.success('Report Submitted!', {
        description: 'Your report has been submitted and is under review.',
        duration: 4000
      });
    } catch (error) {
      console.error('Failed to save report to backend:', error);

      toast.error('Submission Failed', {
        description: `Unable to submit report: ${error instanceof Error ? error.message : String(error)}`,
        duration: 5000
      });
      // Continue anyway to show success dialog (local state still works)
    }

    // Create the report in local state
    onSubmit({
      title: finalCategory,
      location: location,
      category: finalCategory,
      description: description || undefined,
      imageUrl: previewUrl || undefined,
    });

    // Show success dialog
    setShowSuccessDialog(true);
  };

  const copyTrackingLink = async () => {
    try {
      await navigator.clipboard.writeText(trackingLink);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = trackingLink;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    }
  };

  const handleDialogClose = () => {
    setShowSuccessDialog(false);
    // Reset form
    setSelectedFile(null);
    setPreviewUrl(null);
    setSelectedCategory('');
    setCustomCategory('');
    setDescription('');
    setAiSuggestion('');
    setIsAnalyzing(false);
    setTrackingId('');
    setTrackingLink('');
    setLinkCopied(false);
    setExpandedSection('photo');
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(4);
        const lon = position.coords.longitude.toFixed(4);
        const latDir = position.coords.latitude >= 0 ? 'N' : 'S';
        const lonDir = position.coords.longitude >= 0 ? 'E' : 'W';
        setLocation(`${Math.abs(parseFloat(lat))}° ${latDir}, ${Math.abs(parseFloat(lon))}° ${lonDir}`);
        setLoadingLocation(false);
      },
      (error) => {
        setLoadingLocation(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            alert('Location access denied. Please enable location permissions in your browser settings.');
            break;
          case error.POSITION_UNAVAILABLE:
            alert('Location information is unavailable.');
            break;
          case error.TIMEOUT:
            alert('Location request timed out.');
            break;
          default:
            alert('An unknown error occurred while getting location.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* AI Notice */}
      {!selectedFile && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex items-start gap-3">
          <Sparkles size={20} className="text-emerald-600 mt-0.5" />
          <p className="text-sm text-emerald-900">AI will auto-detect waste type from your photo</p>
        </div>
      )}

      {/* AI Analysis Status */}
      {isAnalyzing && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
          <div className="animate-spin">
            <Sparkles size={20} className="text-blue-600" />
          </div>
          <p className="text-sm text-blue-900">AI is analyzing your photo...</p>
        </div>
      )}

      {/* AI Suggestion Result */}
      {aiSuggestion && !isAnalyzing && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
          <Sparkles size={20} className="text-green-600 mt-0.5" />
          <div>
            <p className="text-sm text-green-900 font-medium">AI detected: {aiSuggestion}</p>
            <p className="text-xs text-green-700 mt-1">Category has been auto-selected. You can change it below if needed.</p>
          </div>
        </div>
      )}

      {/* Report Form */}
      <div className="space-y-4">
        {/* Photo Upload */}
        <Collapsible
          open={expandedSection === 'photo'}
          onOpenChange={(open) => setExpandedSection(open ? 'photo' : null)}
        >
          <CollapsibleTrigger className="w-full bg-white border border-slate-300 rounded-lg p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
            <div className="flex items-center gap-3">
              <Camera size={20} className="text-emerald-600" />
              <span className="text-base">Photo Evidence</span>
            </div>
            <span className="text-sm text-slate-500">Required</span>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-4">
            {/* Hidden file input for gallery */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Hidden canvas for photo capture */}
            <canvas ref={canvasRef} className="hidden" />

            {showCamera ? (
              <div className="relative bg-black rounded-lg overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-[400px] object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent">
                  <div className="flex items-center justify-center gap-4">
                    <Button
                      variant="outline"
                      onClick={closeCamera}
                      className="bg-white/90 hover:bg-white"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={capturePhoto}
                      className="bg-emerald-600 hover:bg-emerald-700 px-8"
                    >
                      <Camera size={20} className="mr-2" />
                      Capture Photo
                    </Button>
                  </div>
                </div>
              </div>
            ) : !selectedFile ? (
              <div className="space-y-3">
                <div
                  onClick={openCamera}
                  className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center bg-white hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <Camera size={48} className="mx-auto text-slate-400 mb-3" />
                  <p className="text-sm text-slate-600 font-medium">Take Photo or Upload</p>
                  <p className="text-xs text-slate-400 mt-1">PNG, JPG up to 10MB</p>
                </div>
                <div className="flex gap-3 w-full">
                  <Button
                    variant="outline"
                    className="flex-1 flex items-center justify-center whitespace-nowrap"
                    onClick={openCamera}
                  >
                    <Camera size={18} className="mr-2" />
                    Open Camera
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 flex items-center justify-center whitespace-nowrap"
                    onClick={() => {
                      // Create gallery input (no capture attribute)
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.accept = 'image/*';
                      input.onchange = (e) => {
                        const file = (e.target as HTMLInputElement)?.files?.[0];
                        if (file) {
                          setSelectedFile(file);
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            const imageData = reader.result as string;
                            setPreviewUrl(imageData);
                            analyzeImage(imageData);
                          };
                          reader.readAsDataURL(file);
                        }
                      };
                      input.click();
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg>
                    Gallery
                  </Button>
                </div>
              </div>
            ) : (
              <div className="bg-white border-2 border-emerald-300 rounded-lg p-4">
                {previewUrl && (
                  <div className="mb-3 relative">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-full h-64 object-cover rounded-lg"
                    />
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Camera size={20} className="text-emerald-600" />
                    <div>
                      <p className="text-sm text-slate-900">{selectedFile.name}</p>
                      <p className="text-xs text-slate-500">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleFileClick}
                    >
                      Change
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={removeFile}
                      className="text-red-600 hover:text-red-700"
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CollapsibleContent>
        </Collapsible>

        {/* Category Selection */}
        <Collapsible
          open={expandedSection === 'category'}
          onOpenChange={(open) => setExpandedSection(open ? 'category' : null)}
        >
          <CollapsibleTrigger className="w-full bg-white border border-slate-300 rounded-lg p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
            <span className="text-base">Issue Category</span>
            <span className="text-sm text-emerald-600">
              {selectedCategory || 'Select'}
            </span>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => {
                    setSelectedCategory(category);
                    if (category !== 'Other') {
                      setCustomCategory('');
                    }
                  }}
                  className={`p-4 border rounded-lg text-sm transition-all hover:shadow-md ${selectedCategory === category
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                      : 'border-slate-300 bg-white hover:border-emerald-300'
                    }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Custom Category Input for "Other" */}
            {selectedCategory === 'Other' && (
              <div className="mt-4">
                <input
                  type="text"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Please specify the issue type..."
                  className="w-full p-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  autoFocus
                />
              </div>
            )}
          </CollapsibleContent>
        </Collapsible>

        {/* Location */}
        <Collapsible
          open={expandedSection === 'location'}
          onOpenChange={(open) => setExpandedSection(open ? 'location' : null)}
        >
          <CollapsibleTrigger className="w-full bg-white border border-slate-300 rounded-lg p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
            <div className="flex items-center gap-3">
              <MapPin size={20} className="text-emerald-600" />
              <div className="flex-1 min-w-0">
                <span className="text-base">Location</span>
              </div>
            </div>
            <span className="text-sm text-emerald-600 truncate max-w-[200px]">{location}</span>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-4">
            <div className="space-y-3">
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Enter location or coordinates"
                className="w-full p-3 border border-slate-300 rounded-lg text-sm"
              />
              <Button
                variant="outline"
                className="w-full"
                onClick={handleUseCurrentLocation}
                disabled={loadingLocation}
              >
                <MapPin size={16} className="mr-2" />
                {loadingLocation ? 'Getting Location...' : 'Use Current Location'}
              </Button>
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Description */}
        <Collapsible
          open={expandedSection === 'description'}
          onOpenChange={(open) => setExpandedSection(open ? 'description' : null)}
        >
          <CollapsibleTrigger className="w-full bg-white border border-slate-300 rounded-lg p-2 flex items-center justify-between">
            <span className="text-sm">Description</span>
            <span className="text-xs text-slate-500">Optional</span>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2">
            <textarea
              placeholder="Describe the issue..."
              className="w-full p-2 border border-slate-300 rounded-lg resize-none text-sm"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </CollapsibleContent>
        </Collapsible>

        {/* Lifecycle Info */}
        <Collapsible
          open={expandedSection === 'lifecycle'}
          onOpenChange={(open) => setExpandedSection(open ? 'lifecycle' : null)}
        >
          <CollapsibleTrigger className="w-full bg-slate-100 border border-slate-200 rounded-lg p-2 flex items-center gap-2">
            <Info size={12} className="text-slate-600" />
            <span className="text-xs">Report Lifecycle (6 Steps)</span>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-1 bg-slate-50 border border-slate-200 rounded-lg p-2">
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-slate-600">
              <div className="flex items-center gap-1">
                <div className="w-1 h-1 rounded-full bg-slate-400" />
                <span>1. Submitted</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-1 h-1 rounded-full bg-slate-400" />
                <span>2. Under Review</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-1 h-1 rounded-full bg-slate-400" />
                <span>3. In Progress</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-1 h-1 rounded-full bg-slate-400" />
                <span>4. Resolved</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-1 h-1 rounded-full bg-slate-400" />
                <span>5. Verified</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-1 h-1 rounded-full bg-slate-400" />
                <span>6. Closed</span>
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>

      {/* Submit Button - Fixed at bottom */}
      <div className="pt-3">
        <Button
          className="w-full bg-emerald-600 hover:bg-emerald-700 flex items-center justify-center gap-2"
          onClick={handleSubmit}
        >
          <Send size={16} />
          Submit Report
        </Button>
      </div>

      {/* Success Dialog */}
      <AlertDialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <div className="flex justify-center mb-4">
              <CheckCircle size={64} className="text-emerald-600" />
            </div>
            <AlertDialogTitle className="text-center text-2xl">
              Report Submitted Successfully!
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center space-y-4">
              <p className="text-base">
                Your report has been received and is now being reviewed.
              </p>

              {/* Tracking Information */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-center gap-2 text-emerald-700">
                  <Link2 size={18} />
                  <span className="font-semibold">Tracking ID</span>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-mono font-bold text-slate-900">{trackingId}</p>
                  <p className="text-xs text-slate-600 mt-1">Save this ID to track your report</p>
                </div>
              </div>

              {/* Shareable Link */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 flex items-center gap-1">
                  <ExternalLink size={14} />
                  Shareable Tracking Link
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={trackingLink}
                    readOnly
                    className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg font-mono text-slate-600"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={copyTrackingLink}
                    className={linkCopied ? 'bg-emerald-50 border-emerald-300' : ''}
                  >
                    {linkCopied ? (
                      <>
                        <CheckCircle size={16} className="text-emerald-600" />
                      </>
                    ) : (
                      <>
                        <Copy size={16} />
                      </>
                    )}
                  </Button>
                </div>
                {linkCopied && (
                  <p className="text-xs text-emerald-600 text-center">Link copied to clipboard!</p>
                )}
              </div>

              {/* Status Stages Preview */}
              <div className="border-t border-slate-200 pt-3">
                <p className="text-xs text-slate-600 mb-2">Your report will go through these stages:</p>
                <div className="space-y-1 text-left">
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="font-medium">Submitted</span>
                    <span className="text-slate-500">→ Under Review → In Progress → Resolved → Verified → Closed</span>
                  </div>
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col">
            <Button
              className="w-full bg-emerald-600 hover:bg-emerald-700"
              onClick={handleDialogClose}
            >
              View My Reports
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => window.open(trackingLink, '_blank')}
            >
              <ExternalLink size={16} className="mr-2" />
              Open Tracking Page
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}