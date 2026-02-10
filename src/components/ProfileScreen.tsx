import { useState } from 'react';
import { Award, Gift, Coins, IndianRupee, Trophy, Star } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

export function ProfileScreen() {
  const [withdrawAmount, setWithdrawAmount] = useState('');

  const badges = [
    { id: 1, name: 'First Report', icon: '🎯', earned: true },
    { id: 2, name: '10 Reports', icon: '⭐', earned: true },
    { id: 3, name: 'Verified Hero', icon: '✅', earned: true },
    { id: 4, name: 'Eco Champion', icon: '🌱', earned: false },
  ];

  const withdrawalHistory = [
    { id: 1, points: 1000, money: 100, date: '15 Feb 2025', status: 'Completed', method: 'UPI' },
    { id: 2, points: 500, money: 50, date: '01 Feb 2025', status: 'Completed', method: 'Bank' },
  ];

  const totalPoints = 3000;
  const totalWithdrawn = 1800;
  const availablePoints = totalPoints - totalWithdrawn;

  const handleWithdraw = () => {
    console.log('Withdrawing:', withdrawAmount);
  };

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white p-8 rounded-xl shadow-lg flex items-center gap-6">
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-5xl">
          👤
        </div>
        <div className="flex-1">
          <h2 className="text-2xl">John Doe</h2>
          <p className="text-base opacity-90">Member since Jan 2025</p>
        </div>
      </div>

      <Tabs defaultValue="wallet" className="w-full">
        <TabsList className="w-full grid grid-cols-3">
          <TabsTrigger value="wallet">Wallet</TabsTrigger>
          <TabsTrigger value="achievements">Badges</TabsTrigger>
          <TabsTrigger value="stats">Stats</TabsTrigger>
        </TabsList>

        {/* Wallet Tab */}
        <TabsContent value="wallet" className="mt-6 space-y-6">
          {/* Points Balance */}
          <div className="bg-white border-2 border-emerald-300 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <Coins size={24} className="text-emerald-600" />
              <h2 className="text-lg">Available Points</h2>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-5xl text-emerald-700">{availablePoints}</span>
              <span className="text-base text-slate-600">= ₹{availablePoints / 10}</span>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Conversion Rate */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-blue-900">Conversion Rate</span>
                <span className="text-base text-blue-700">10 pts = ₹1</span>
              </div>
            </div>

            {/* Quick Withdraw */}
            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <label className="text-sm text-slate-700 block mb-3">Enter Points (min 100)</label>
              <input
                type="number"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="100"
                className="w-full p-3 border border-slate-300 rounded text-sm mb-3"
                min="100"
                max={availablePoints}
              />
              
              {withdrawAmount && Number(withdrawAmount) >= 100 && (
                <p className="text-sm text-emerald-600 mb-3">
                  You will receive: ₹{Number(withdrawAmount) / 10}
                </p>
              )}

              <div className="grid grid-cols-4 gap-2 mb-3">
                {[100, 500, 1000, availablePoints].map((amount) => (
                  <button
                    key={amount}
                    onClick={() => setWithdrawAmount(amount.toString())}
                    className="p-2 text-sm border border-blue-300 rounded bg-blue-50 hover:bg-blue-100 transition-colors"
                    disabled={amount > availablePoints}
                  >
                    {amount === availablePoints ? 'All' : amount}
                  </button>
                ))}
              </div>

              <select className="w-full p-3 border border-slate-300 rounded text-sm mb-3 bg-white">
                <option>UPI</option>
                <option>Bank Transfer</option>
                <option>Paytm Wallet</option>
              </select>

              <Button 
                onClick={handleWithdraw}
                className="w-full bg-emerald-600 hover:bg-emerald-700 py-6"
                disabled={!withdrawAmount || Number(withdrawAmount) < 100}
              >
                <IndianRupee size={16} className="mr-2" />
                Withdraw to Cash
              </Button>
            </div>
          </div>

          {/* Withdrawal History */}
          <div>
            <h3 className="text-lg text-slate-700 mb-4">Recent Withdrawals</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {withdrawalHistory.map((item) => (
                <div key={item.id} className="border border-slate-200 rounded-lg p-4 bg-white hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <IndianRupee size={16} className="text-emerald-600" />
                        <p className="text-base">{item.money}</p>
                      </div>
                      <p className="text-sm text-slate-500">{item.points} pts • {item.method} • {item.date}</p>
                    </div>
                    <Badge className="text-sm bg-green-100 text-green-700">
                      {item.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Achievements Tab */}
        <TabsContent value="achievements" className="mt-6 space-y-6">
          <div>
            <h2 className="text-lg mb-4">Badges & Achievements</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  className={`bg-white border rounded-xl p-6 text-center hover:shadow-lg transition-shadow ${
                    badge.earned ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 opacity-50'
                  }`}
                >
                  <div className="text-5xl mb-3">{badge.icon}</div>
                  <p className="text-sm">{badge.name}</p>
                  {badge.earned && (
                    <Badge className="text-xs bg-emerald-600 mt-2">Earned</Badge>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Certificates Preview */}
          <div>
            <h2 className="text-lg mb-4">Certificates</h2>
            <div className="space-y-4">
              <div className="bg-white border border-emerald-300 rounded-lg p-4 flex items-center gap-4">
                <div className="text-3xl">📜</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">Waste Warrior Certificate</p>
                  <p className="text-sm text-slate-500">Awarded: Jan 2025</p>
                </div>
                <button className="text-sm text-emerald-600">View</button>
              </div>
              <div className="bg-white border border-emerald-300 rounded-lg p-4 flex items-center gap-4">
                <div className="text-3xl">🏆</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">Environmental Champion</p>
                  <p className="text-sm text-slate-500">Awarded: Feb 2025</p>
                </div>
                <button className="text-sm text-emerald-600">View</button>
              </div>
            </div>
          </div>

          {/* Incentive Message */}
          <div className="bg-gradient-to-r from-blue-50 to-emerald-50 border border-emerald-200 rounded-lg p-4">
            <p className="text-sm text-slate-700 text-center">
              🌟 Keep reporting to unlock exclusive rewards!
            </p>
          </div>
        </TabsContent>

        {/* Stats Tab */}
        <TabsContent value="stats" className="flex-1 px-4 mt-2 overflow-y-auto">
          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-2 mb-3">
            <StatCard icon={<Award size={14} />} label="Reports" value="12" />
            <StatCard icon={<Star size={14} />} label="Verified" value="8" />
            <StatCard icon={<Trophy size={14} />} label="Rank" value="#24" />
          </div>

          {/* Points Breakdown */}
          <div className="bg-white border border-slate-200 rounded-lg p-3 mb-3">
            <h3 className="text-sm mb-3">Points Breakdown</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Total Earned</span>
                <span className="text-emerald-600">{totalPoints} pts</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Total Withdrawn</span>
                <span className="text-blue-600">{totalWithdrawn} pts</span>
              </div>
              <div className="border-t border-slate-200 pt-2 flex justify-between">
                <span className="text-slate-900">Available</span>
                <span className="text-emerald-700">{availablePoints} pts</span>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="mb-3">
            <h3 className="text-sm mb-2">Recent Activity</h3>
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="p-2 border-b border-slate-200">
                <p className="text-xs">Reported waste overflow</p>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-xs text-slate-500">2 days ago</span>
                  <span className="text-xs text-emerald-600">+50 pts</span>
                </div>
              </div>
              <div className="p-2 border-b border-slate-200">
                <p className="text-xs">Report verified</p>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-xs text-slate-500">5 days ago</span>
                  <span className="text-xs text-emerald-600">+30 pts</span>
                </div>
              </div>
              <div className="p-2">
                <p className="text-xs">Completed challenge</p>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-xs text-slate-500">1 week ago</span>
                  <span className="text-xs text-emerald-600">+100 pts</span>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-2 text-center">
      <div className="flex justify-center text-emerald-600 mb-1">{icon}</div>
      <div className="text-lg">{value}</div>
      <div className="text-xs text-slate-600">{label}</div>
    </div>
  );
}