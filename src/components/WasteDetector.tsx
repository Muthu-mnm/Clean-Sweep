import { useState, useRef, useEffect } from 'react';
import { Camera, Sparkles, MapPin, Navigation, Phone, Clock, Upload, X } from 'lucide-react';
import { Button } from './ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from './ui/sheet';

interface Dumpsite {
  id: number;
  name: string;
  address: string;
  distance: number;
  operatingHours: string;
  phone: string;
  wasteTypes: string[];
  lat: number;
  lng: number;
}

interface WasteDetectorProps {
  isOpen: boolean;
  onClose: () => void;
}

export function WasteDetector({ isOpen, onClose }: WasteDetectorProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [detectedWaste, setDetectedWaste] = useState<string | null>(null);
  const [showDumpsites, setShowDumpsites] = useState(false);
  const [currentLocation, setCurrentLocation] = useState({ lat: 9.9252, lng: 78.1198 });
  const [locationLoading, setLocationLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Get user's actual location when component mounts
    if (navigator.geolocation && isOpen) {
      setLocationLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setLocationLoading(false);
        },
        (error) => {
          setLocationLoading(false);
          console.log('Location error:', error.message);
          // Keep default location if error
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    }
  }, [isOpen]);

  const allDumpsites: Dumpsite[] = [
    {
      id: 1,
      name: 'Vellakkal Solid Waste Management Facility',
      address: 'Vellakkal, Near Ring Road, Madurai',
      distance: 1.2,
      operatingHours: '6 AM - 8 PM',
      phone: '+91-452-2400101',
      wasteTypes: ['General Waste', 'Recyclables', 'Bio Waste'],
      lat: 9.9170,
      lng: 78.0940
    },
    {
      id: 2,
      name: 'Avaniyapuram Waste Collection Center',
      address: 'Avaniyapuram Main Road, Madurai',
      distance: 2.0,
      operatingHours: '24/7',
      phone: '+91-452-2400202',
      wasteTypes: ['General Waste', 'Hazardous Waste'],
      lat: 9.8810,
      lng: 78.1020
    },
    {
      id: 3,
      name: 'SS Colony Recycling Yard',
      address: 'SS Colony, Thiruparankundram Road, Madurai',
      distance: 3.1,
      operatingHours: '7 AM - 6 PM',
      phone: '+91-452-2400303',
      wasteTypes: ['Recyclables', 'E-Waste', 'Composting'],
      lat: 9.9122,
      lng: 78.1128
    },
    {
      id: 4,
      name: 'Pasumalai Hazardous Waste Facility',
      address: 'Pasumalai Hills Road, Madurai',
      distance: 4.5,
      operatingHours: '8 AM - 5 PM (Mon-Fri)',
      phone: '+91-452-2400404',
      wasteTypes: ['Hazardous Waste', 'Chemical Waste'],
      lat: 9.9422,
      lng: 78.1398
    },
    {
      id: 5,
      name: 'Tallakulam Organic Composting Unit',
      address: 'Tallakulam, Near Periyar Bus Stand, Madurai',
      distance: 2.8,
      operatingHours: '7 AM - 7 PM',
      phone: '+91-452-2400505',
      wasteTypes: ['Composting', 'Organic Waste', 'Bio Waste'],
      lat: 9.9192,
      lng: 78.1238
    }
  ];

  const analyzeImage = (imageData: string) => {
    setIsAnalyzing(true);
    setDetectedWaste(null);
    setShowDumpsites(false);

    // Simulate AI analysis
    setTimeout(() => {
      const wasteTypes = [
        'General Waste',
        'Recyclables',
        'E-Waste',
        'Hazardous Waste',
        'Composting'
      ];
      
      // Randomly select a waste type for demo
      const detected = wasteTypes[Math.floor(Math.random() * wasteTypes.length)];
      setDetectedWaste(detected);
      setIsAnalyzing(false);
      setShowDumpsites(true);
    }, 2000);
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target?.files?.[0];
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

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setDetectedWaste(null);
    setShowDumpsites(false);
    setIsAnalyzing(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const filteredDumpsites = detectedWaste
    ? allDumpsites.filter(site => 
        site.wasteTypes.includes(detectedWaste) || 
        site.wasteTypes.includes('General Waste')
      )
    : allDumpsites;

  const openGoogleMaps = (dumpsite: Dumpsite) => {
    const url = `https://www.google.com/maps/dir/?api=1&origin=${currentLocation.lat},${currentLocation.lng}&destination=${dumpsite.lat},${dumpsite.lng}&travelmode=driving`;
    window.open(url, '_blank');
  };

  const callDumpsite = (phone: string) => {
    window.open(`tel:${phone}`, '_self');
  };

  return (
    <Sheet open={isOpen} onOpenChange={handleClose}>
      <SheetContent 
        side="bottom" 
        className="h-[80vh] rounded-t-2xl max-w-[375px] mx-auto left-0 right-0"
      >
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Sparkles size={18} className="text-emerald-600" />
            AI Waste Detection & Disposal
          </SheetTitle>
        </SheetHeader>

        <div className="mt-4 space-y-4 overflow-y-auto h-[calc(80vh-80px)] pb-4">
          {/* Upload Section */}
          {!selectedFile && (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              
              <div 
                onClick={handleFileClick}
                className="border-2 border-dashed border-emerald-300 rounded-lg p-8 text-center bg-emerald-50 hover:bg-emerald-100 cursor-pointer transition-colors"
              >
                <Camera size={48} className="mx-auto text-emerald-600 mb-3" />
                <p className="text-sm text-emerald-900 font-medium">Upload Waste Photo</p>
                <p className="text-xs text-emerald-700 mt-1">AI will identify the waste type</p>
                <Button className="mt-4 bg-emerald-600 hover:bg-emerald-700">
                  <Upload size={16} className="mr-2" />
                  Choose Photo
                </Button>
              </div>
            </div>
          )}

          {/* Preview & Analysis */}
          {selectedFile && (
            <div>
              <div className="relative">
                {previewUrl && (
                  <img 
                    src={previewUrl} 
                    alt="Waste preview" 
                    className="w-full h-48 object-cover rounded-lg"
                  />
                )}
                <button
                  onClick={handleReset}
                  className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white p-2 rounded-full"
                >
                  <X size={16} />
                </button>
              </div>

              {/* AI Analysis Status */}
              {isAnalyzing && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3 mt-4">
                  <div className="animate-spin">
                    <Sparkles size={20} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-blue-900 font-medium">AI is analyzing...</p>
                    <p className="text-xs text-blue-700 mt-1">Identifying waste type from your photo</p>
                  </div>
                </div>
              )}

              {/* Detection Result */}
              {detectedWaste && !isAnalyzing && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
                  <div className="flex items-start gap-3">
                    <Sparkles size={20} className="text-green-600 mt-0.5" />
                    <div>
                      <p className="text-sm text-green-900 font-medium">Detected: {detectedWaste}</p>
                      <p className="text-xs text-green-700 mt-1">
                        Showing nearby disposal facilities for this waste type
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Dumpsites List */}
          {showDumpsites && detectedWaste && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-slate-900 flex items-center gap-2">
                <MapPin size={16} className="text-emerald-600" />
                Suitable Disposal Facilities ({filteredDumpsites.length})
              </h3>

              {filteredDumpsites.map((dumpsite) => (
                <div key={dumpsite.id} className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium">{dumpsite.name}</h4>
                      <p className="text-xs text-slate-500 mt-1 flex items-start gap-1">
                        <MapPin size={10} className="mt-0.5 shrink-0" />
                        <span className="line-clamp-2">{dumpsite.address}</span>
                      </p>
                    </div>
                    <div className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs shrink-0 ml-2">
                      {dumpsite.distance} km
                    </div>
                  </div>

                  {/* Operating Hours */}
                  <div className="flex items-center gap-2 text-xs text-slate-600 mb-2">
                    <Clock size={12} />
                    <span>{dumpsite.operatingHours}</span>
                  </div>

                  {/* Waste Types */}
                  <div className="flex flex-wrap gap-1 mb-3">
                    {dumpsite.wasteTypes.map((type) => (
                      <span 
                        key={type} 
                        className={`px-2 py-0.5 rounded-full text-xs ${
                          type === detectedWaste 
                            ? 'bg-emerald-100 text-emerald-700 font-medium' 
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {type}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      size="sm"
                      onClick={() => openGoogleMaps(dumpsite)}
                      className="bg-blue-600 hover:bg-blue-700 gap-2"
                    >
                      <Navigation size={14} />
                      Navigate
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => callDumpsite(dumpsite.phone)}
                      className="gap-2"
                    >
                      <Phone size={14} />
                      Call
                    </Button>
                  </div>
                </div>
              ))}

              {filteredDumpsites.length === 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-center">
                  <p className="text-sm text-amber-900">
                    No specific facilities found for {detectedWaste}. 
                    Please contact your local waste management office.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Info Note */}
          {showDumpsites && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-xs text-blue-900">
                💡 <strong>Tip:</strong> Call ahead to confirm availability and requirements for {detectedWaste}.
              </p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
