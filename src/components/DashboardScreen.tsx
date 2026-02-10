import { TrendingUp, Award, Route, Target } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { DumpsiteFinder } from './DumpsiteFinder';

export function DashboardScreen() {
  const leaderboard = [
    { rank: 1, name: 'Sarah M.', points: 2450, reports: 45 },
    { rank: 2, name: 'John D.', points: 2100, reports: 38 },
    { rank: 3, name: 'Emma K.', points: 1890, reports: 34 },
    { rank: 4, name: 'You', points: 450, reports: 12 },
  ];

  return (
    <div className="space-y-6">
      <DumpsiteFinder />
      <Tabs defaultValue="analytics" className="w-full">
        <TabsList className="w-full grid grid-cols-3">
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaders</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6 mt-6">
          {/* Chart Placeholder */}
          <div className="bg-white border border-slate-200 rounded-lg p-8 h-80 flex items-center justify-center">
            <div className="text-center text-slate-400">
              <BarChart className="mx-auto mb-3" size={48} />
              <p className="text-sm">Reports Timeline</p>
              <p className="text-sm">Weekly Progress Chart</p>
            </div>
          </div>

          {/* City Progress */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg mb-6 flex items-center gap-2">
              <Target size={20} />
              City-wide Progress
            </h3>
            <div className="space-y-4">
              <ProgressItem label="Reports Resolved" value={78} color="emerald" />
              <ProgressItem label="Active Contributors" value={65} color="blue" />
              <ProgressItem label="Monthly Goal" value={45} color="yellow" />
            </div>
          </div>

          {/* AI Route Optimization */}
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Route size={20} className="text-purple-600 mt-0.5" />
              <div>
                <h3 className="text-base text-purple-900">AI Route Optimization</h3>
                <p className="text-sm text-purple-600 mt-1">
                  23% reduction in collection distance
                </p>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Leaderboard Tab */}
        <TabsContent value="leaderboard" className="mt-6">
          <div className="mb-3 flex items-center gap-2">
            <Award size={16} className="text-emerald-600" />
            <h2>Top Contributors</h2>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            {leaderboard.map((user, index) => (
              <div
                key={user.rank}
                className={`p-3 flex items-center gap-3 ${index !== leaderboard.length - 1 ? 'border-b border-slate-200' : ''
                  } ${user.name === 'You' ? 'bg-emerald-50' : ''}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${user.rank === 1
                      ? 'bg-yellow-400 text-yellow-900'
                      : user.rank === 2
                        ? 'bg-slate-300 text-slate-700'
                        : user.rank === 3
                          ? 'bg-amber-600 text-white'
                          : 'bg-slate-200 text-slate-600'
                    }`}
                >
                  {user.rank}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{user.name}</p>
                  <p className="text-xs text-slate-500">{user.reports} reports</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-emerald-600">{user.points}</p>
                  <p className="text-xs text-slate-500">points</p>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* Insights Tab */}
        <TabsContent value="insights" className="flex-1 p-4 space-y-3 mt-2">
          {/* Category Breakdown */}
          <div className="bg-white border border-slate-200 rounded-lg p-3">
            <h3 className="text-sm mb-3">Issue Category Breakdown</h3>
            <div className="space-y-2">
              <CategoryBar label="Waste Overflow" percentage={35} />
              <CategoryBar label="Illegal Dumping" percentage={28} />
              <CategoryBar label="Litter" percentage={22} />
              <CategoryBar label="Other" percentage={15} />
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-center">
              <div className="text-2xl text-emerald-600">89%</div>
              <div className="text-xs text-slate-600 mt-1">Resolution Rate</div>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
              <div className="text-2xl text-blue-600">3.4k</div>
              <div className="text-xs text-slate-600 mt-1">Total Reports</div>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center">
              <div className="text-2xl text-yellow-600">1.2k</div>
              <div className="text-xs text-slate-600 mt-1">Active Users</div>
            </div>
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-center">
              <div className="text-2xl text-purple-600">4.2</div>
              <div className="text-xs text-slate-600 mt-1">Avg Response (days)</div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ProgressItem({ label, value, color }: { label: string; value: number; color: string }) {
  const colorClasses = {
    emerald: 'bg-emerald-500',
    blue: 'bg-blue-500',
    yellow: 'bg-yellow-500',
  };

  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-slate-600">{label}</span>
        <span className="text-slate-900">{value}%</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full ${colorClasses[color as keyof typeof colorClasses]}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function CategoryBar({ label, percentage }: { label: string; percentage: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-slate-600 w-24">{label}</span>
      <div className="flex-1 h-6 bg-slate-100 rounded overflow-hidden">
        <div
          className="h-full bg-emerald-500 flex items-center justify-end pr-2"
          style={{ width: `${percentage}%` }}
        >
          <span className="text-xs text-white">{percentage}%</span>
        </div>
      </div>
    </div>
  );
}

function BarChart({ className, size }: { className?: string; size?: number }) {
  return (
    <svg
      width={size || 48}
      height={size || 48}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={className}
    >
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}