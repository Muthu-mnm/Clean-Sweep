import { Info, AlertTriangle, MapPin, Clock, Users, Flame } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Button } from './ui/button';

export function PriorityScoreInfo() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-1">
          <Info size={14} />
          How Priority Works
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Flame size={18} className="text-orange-600" />
            AI Priority Scoring System
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 text-sm">
          <p className="text-slate-600">
            Complaints are automatically scored (0-100) based on multiple factors to ensure 
            critical issues are addressed first.
          </p>

          <div className="space-y-3">
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <AlertTriangle size={16} className="text-red-600" />
                <span className="text-sm text-red-900">Severity Factor (40%)</span>
              </div>
              <p className="text-xs text-red-700">
                Hazardous waste, health risks, and safety concerns receive highest priority
              </p>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <MapPin size={16} className="text-orange-600" />
                <span className="text-sm text-orange-900">Location Impact (25%)</span>
              </div>
              <p className="text-xs text-orange-700">
                High-traffic areas, schools, hospitals, and public spaces get priority
              </p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <Clock size={16} className="text-yellow-600" />
                <span className="text-sm text-yellow-900">Response Time (20%)</span>
              </div>
              <p className="text-xs text-yellow-700">
                Older complaints and repeated issues increase priority over time
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <Users size={16} className="text-blue-600" />
                <span className="text-sm text-blue-900">Community Reports (15%)</span>
              </div>
              <p className="text-xs text-blue-700">
                Multiple reports for same location indicate widespread issue
              </p>
            </div>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
            <p className="text-xs text-emerald-900">
              <strong>Route Optimization:</strong> The system also considers geographic proximity 
              to minimize travel time and maximize efficiency when assigning tasks to workers.
            </p>
          </div>

          <div className="text-xs text-slate-500 italic">
            Priority scores are recalculated every 15 minutes to reflect changing conditions.
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
