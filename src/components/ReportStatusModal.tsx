import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Report } from '../App';
import { CheckCircle, Circle, Loader, MapPin } from 'lucide-react';

interface ReportStatusModalProps {
  report: Report | null;
  isOpen: boolean;
  onClose: () => void;
}

const lifecycleSteps = [
  { step: 1, name: 'Submitted', description: 'Your report has been received and is pending review.' },
  { step: 2, name: 'Under Review', description: 'An official is reviewing your report for validity and priority.' },
  { step: 3, name: 'In Progress', description: 'A cleanup crew has been assigned and is working on the issue.' },
  { step: 4, name: 'Resolved', description: 'The issue has been addressed. Awaiting verification.' },
  { step: 5, name: 'Verified & Closed', description: 'A municipal official has verified the resolution. Report is now closed. Thank you for your contribution!' },
];

export function ReportStatusModal({ report, isOpen, onClose }: ReportStatusModalProps) {
  if (!report) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">{report.title}</DialogTitle>
          <DialogDescription className="flex items-center gap-1 text-sm text-slate-500 pt-1">
            <MapPin size={14} />
            {report.location}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 space-y-6">
          {lifecycleSteps.map((item, index) => {
            const isCompleted = report.step >= item.step;
            const isCurrent = report.step === item.step;
            const isFuture = report.step < item.step;

            return (
              <div key={item.step} className="flex items-start gap-4">
                <div className="flex flex-col items-center">
                  {isCompleted ? (
                    <CheckCircle className="text-emerald-600" />
                  ) : isCurrent ? (
                    <Loader className="text-blue-600 animate-spin" />
                  ) : (
                    <Circle className="text-slate-400" />
                  )}
                  {index < lifecycleSteps.length - 1 && (
                    <div className={`w-0.5 h-8 mt-2 ${isCompleted ? 'bg-emerald-600' : 'bg-slate-300'}`} />
                  )}
                </div>
                <div>
                  <p className={`font-medium ${isCurrent ? 'text-blue-600' : isCompleted ? 'text-slate-900' : 'text-slate-500'}`}>
                    {item.name}
                  </p>
                  <p className="text-sm text-slate-500">{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
