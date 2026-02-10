import { MessageSquare, Share2, Target, Trophy, Flame, Calendar } from 'lucide-react';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

export function CommunityScreen() {
  const challenges = [
    { id: 1, title: 'Weekend Warrior', description: 'Report 5 issues this weekend', progress: 3, goal: 5, reward: 100 },
    { id: 2, title: 'Neighborhood Hero', description: 'Get 3 reports verified', progress: 1, goal: 3, reward: 150 },
  ];

  const discussions = [
    { id: 1, user: 'Alex P.', topic: 'Park Street needs attention', replies: 12, time: '2h ago' },
    { id: 2, user: 'Maria S.', topic: 'Thanks to cleanup crew!', replies: 24, time: '5h ago' },
    { id: 3, user: 'David L.', topic: 'New recycling bins', replies: 8, time: '1d ago' },
  ];

  return (
    <div className="space-y-6">
      {/* Community Stats Header */}
      <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white p-8 rounded-xl shadow-lg">
        <h2 className="mb-4 flex items-center gap-2 text-xl">
          <Flame size={24} />
          Community Impact
        </h2>
        <div className="grid grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-4xl">1.2k</div>
            <div className="text-sm opacity-90">Users</div>
          </div>
          <div className="text-center">
            <div className="text-4xl">3.4k</div>
            <div className="text-sm opacity-90">Reports</div>
          </div>
          <div className="text-center">
            <div className="text-4xl">89%</div>
            <div className="text-sm opacity-90">Resolved</div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="challenges" className="w-full">
        <TabsList className="w-full grid grid-cols-3">
          <TabsTrigger value="challenges">Challenges</TabsTrigger>
          <TabsTrigger value="discussions">Discuss</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
        </TabsList>

        {/* Challenges Tab */}
        <TabsContent value="challenges" className="space-y-6 mt-6">
          <div className="flex items-center gap-2">
            <Target size={20} className="text-emerald-600" />
            <h2 className="text-lg">Active Challenges</h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4">
            {challenges.map((challenge) => (
              <div key={challenge.id} className="bg-white border border-slate-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start gap-3">
                  <div className="w-16 h-16 bg-yellow-100 rounded-lg flex items-center justify-center shrink-0">
                    <Trophy size={28} className="text-yellow-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base">{challenge.title}</h3>
                    <p className="text-sm text-slate-500 mt-1">{challenge.description}</p>
                    
                    {/* Progress */}
                    <div className="mt-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-600">Progress</span>
                        <span className="text-emerald-600">{challenge.progress}/{challenge.goal}</span>
                      </div>
                      <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500"
                          style={{ width: `${(challenge.progress / challenge.goal) * 100}%` }}
                        />
                      </div>
                    </div>
                    
                    <p className="text-sm text-yellow-600 mt-3">🏆 {challenge.reward} points</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Social Sharing */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-900">Share your impact with friends</p>
              </div>
              <Button size="sm" variant="outline" className="gap-2">
                <Share2 size={16} />
                Share
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Discussions Tab */}
        <TabsContent value="discussions" className="mt-6 space-y-6">
          <div className="flex items-center gap-2">
            <MessageSquare size={20} className="text-emerald-600" />
            <h2 className="text-lg">Community Discussions</h2>
          </div>
          
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            {discussions.map((discussion, index) => (
              <div
                key={discussion.id}
                className={`p-4 hover:bg-slate-50 transition-colors ${
                  index !== discussions.length - 1 ? 'border-b border-slate-200' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{discussion.topic}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                      <span>{discussion.user}</span>
                      <span>•</span>
                      <span>{discussion.time}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-slate-500 ml-2">
                    <MessageSquare size={14} />
                    {discussion.replies}
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <Button variant="outline" className="w-full">
            View All Discussions
          </Button>
        </TabsContent>

        {/* Events Tab */}
        <TabsContent value="events" className="space-y-6 mt-6">
          <div className="flex items-center gap-2">
            <Calendar size={20} className="text-emerald-600" />
            <h2 className="text-lg">Upcoming Events</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
              <div className="flex gap-4 items-start">
                <div className="bg-emerald-100 rounded-lg p-3 text-center min-w-[64px]">
                  <div className="text-sm text-emerald-700">SAT</div>
                  <div className="text-2xl text-emerald-900">24</div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-base">Community Cleanup Drive</p>
                  <p className="text-sm text-slate-500 mt-1">Central Park • 9:00 AM</p>
                  <Button size="sm" className="w-full mt-4 bg-emerald-600 hover:bg-emerald-700">
                    Join Event
                  </Button>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
              <div className="flex gap-4 items-start">
                <div className="bg-blue-100 rounded-lg p-3 text-center min-w-[64px]">
                  <div className="text-sm text-blue-700">SUN</div>
                  <div className="text-2xl text-blue-900">25</div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-base">Recycling Workshop</p>
                  <p className="text-sm text-slate-500 mt-1">Community Center • 2:00 PM</p>
                  <Button size="sm" variant="outline" className="w-full mt-4">
                    Learn More
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}