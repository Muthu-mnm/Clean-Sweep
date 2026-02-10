import { useState, useEffect } from 'react';
import { MapPin, Navigation, Phone, Clock, Info } from 'lucide-react';
import { Button } from './ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';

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
  status: 'Open' | 'Closed' | 'Closing Soon';
}

export function DumpsiteFinder() {
  // Default to Madurai coordinates, will be updated with actual location
  const [currentLocation, setCurrentLocation] = useState({ lat: 9.9252, lng: 78.1198 });
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    // Get user's actual location when component mounts
    if (navigator.geolocation) {
      setLocationLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setLocationLoading(false);
          setLocationError(null);
        },
        (error) => {
          setLocationLoading(false);
          switch (error.code) {
            case error.PERMISSION_DENIED:
              setLocationError('Location access denied');
              break;
            case error.POSITION_UNAVAILABLE:
              setLocationError('Location unavailable');
              break;
            case error.TIMEOUT:
              setLocationError('Location request timeout');
              break;
            default:
              setLocationError('Location error');
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    }
  }, []);

  const dumpsites: Dumpsite[] = [
    {
      id: 1,
      name: 'Vellakkal Solid Waste Management Facility',
      address: 'Vellakkal, Near Ring Road, Madurai',
      distance: 1.2,
      operatingHours: '6 AM - 8 PM',
      phone: '+91-452-2400101',
      wasteTypes: ['General', 'Recyclables', 'Bio'],
      lat: 9.9170,
      lng: 78.0940,
      status: 'Open'
    },
    {
      id: 2,
      name: 'Avaniyapuram Waste Collection Center',
      address: 'Avaniyapuram Main Road, Madurai',
      distance: 2.0,
      operatingHours: '24/7',
      phone: '+91-452-2400202',
      wasteTypes: ['General', 'Hazardous'],
      lat: 9.8810,
      lng: 78.1020,
      status: 'Open'
    },
    {
      id: 3,
      name: 'SS Colony Recycling Yard',
      address: 'SS Colony, Thiruparankundram Road',
      distance: 3.1,
      operatingHours: '7 AM - 6 PM',
      phone: '+91-452-2400303',
      wasteTypes: ['Recyclables', 'E-Waste'],
      lat: 9.9122,
      lng: 78.1128,
      status: 'Closing Soon'
    }
  ];

  // Navigation inside Madurai
  const openGoogleMaps = (dumpsite: Dumpsite) => {
    const url = `https://www.google.com/maps/dir/?api=1&origin=${currentLocation.lat},${currentLocation.lng}&destination=${dumpsite.lat},${dumpsite.lng}&travelmode=driving`;
    window.open(url, '_blank');
  };

  const callDumpsite = (phone: string) => {
    window.open(`tel:${phone}`, '_self');
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/20 w-full h-12 rounded-xl transition-all duration-300 transform hover:scale-[1.02]">
          <MapPin className="mr-2 h-5 w-5" />
          Find Nearest Dumpsite
        </Button>
      </SheetTrigger>

      <SheetContent
        side="bottom"
        className="h-[85vh] rounded-t-[32px] p-0 overflow-hidden bg-slate-50/50 backdrop-blur-xl border-t border-white/20"
      >
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-slate-300/50 rounded-full" />

        <SheetHeader className="px-6 pt-8 pb-4 bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-10">
          <SheetTitle className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <div className="p-2 bg-blue-100 rounded-full text-blue-600">
              <MapPin size={20} />
            </div>
            Nearby Dumpsites
          </SheetTitle>

          {/* Location Status Pill */}
          <div className="flex items-center gap-2 mt-2">
            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${locationLoading ? 'bg-slate-100 text-slate-600 border-slate-200' :
                locationError ? 'bg-amber-50 text-amber-700 border-amber-200' :
                  'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}>
              <Navigation size={10} />
              {locationLoading ? 'Locating...' :
                locationError ? 'Using default location' :
                  'Current Location Active'}
            </div>
          </div>
        </SheetHeader>

        <div className="p-4 space-y-4 overflow-y-auto h-[calc(85vh-130px)] pb-10">
          {dumpsites.map((dumpsite) => (
            <Card
              key={dumpsite.id}
              className="border-0 shadow-sm hover:shadow-md transition-all duration-300 bg-white overflow-hidden group"
            >
              <CardContent className="p-0">
                <div className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold text-slate-900 text-lg leading-tight mb-1">
                        {dumpsite.name}
                      </h3>
                      <p className="text-sm text-slate-500 flex items-center gap-1">
                        <MapPin size={12} className="shrink-0" />
                        <span className="line-clamp-1">{dumpsite.address}</span>
                      </p>
                    </div>
                    <Badge variant="secondary" className="bg-slate-100 text-slate-700 font-medium shrink-0 ml-2">
                      {dumpsite.distance} km
                    </Badge>
                  </div>

                  <div className="flex items-center gap-3 mb-4">
                    <Badge variant="outline" className={`
                      ${dumpsite.status === 'Open' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        dumpsite.status === 'Closing Soon' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                          'bg-slate-50 text-slate-600 border-slate-200'}
                    `}>
                      {dumpsite.status}
                    </Badge>
                    <div className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                      <Clock size={12} />
                      {dumpsite.operatingHours}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {dumpsite.wasteTypes.map((type) => (
                      <span
                        key={type}
                        className="px-2 py-1 bg-slate-50 text-slate-600 text-[10px] uppercase tracking-wider font-semibold rounded-md border border-slate-100"
                      >
                        {type}
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-[1fr,auto] gap-2">
                    <Button
                      onClick={() => openGoogleMaps(dumpsite)}
                      className="bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200 shadow-lg"
                    >
                      <Navigation size={16} className="mr-2" />
                      Navigate
                    </Button>

                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => callDumpsite(dumpsite.phone)}
                      className="border-slate-200 hover:bg-slate-50 text-slate-600"
                    >
                      <Phone size={18} />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Info Card */}
          <div className="mt-6 p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100/50">
            <div className="flex gap-3">
              <div className="p-2 bg-blue-100 rounded-full h-fit shrink-0">
                <Info size={16} className="text-blue-600" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-blue-900 mb-1">Before you go</h4>
                <p className="text-xs text-blue-700/80 leading-relaxed">
                  Please separate your waste before visiting. Some facilities may charge a nominal fee for large quantities of construction debris.
                </p>
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
