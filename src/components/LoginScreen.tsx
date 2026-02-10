import { User, ShieldCheck, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useState } from 'react';

interface LoginScreenProps {
  onLogin: (role: 'user' | 'official' | 'worker') => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [selectedRole, setSelectedRole] = useState<'user' | 'official' | 'worker' | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRole && email && password) {
      onLogin(selectedRole);
    }
  };

  if (selectedRole) {
    const roleConfig = {
      user: { title: 'Citizen Portal', color: 'emerald', icon: <User size={32} className="text-emerald-600" /> },
      official: { title: 'Officials Portal', color: 'blue', icon: <ShieldCheck size={32} className="text-blue-600" /> },
      worker: { title: 'Worker Portal', color: 'orange', icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-orange-600"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg> }
    };

    const config = roleConfig[selectedRole];

    return (
      <div className="w-full max-w-md mx-auto">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <path d="M20 8L12 12V20C12 25 16 29 20 32C24 29 28 25 28 20V12L20 8Z" stroke="white" strokeWidth="2" fill="white" fillOpacity="0.3"/>
            </svg>
          </div>
          <h1 className="text-3xl text-emerald-600 mb-2">Clean-Sweep</h1>
        </div>

        {/* Login Card */}
        <div className={`bg-white border-2 border-${config.color}-200 rounded-2xl p-8 shadow-xl`}>
          <div className="flex items-center justify-center mb-6">
            <div className={`w-16 h-16 bg-${config.color}-100 rounded-full flex items-center justify-center`}>
              {config.icon}
            </div>
          </div>
          
          <h2 className="text-2xl text-center text-slate-900 mb-2">{config.title}</h2>
          <p className="text-sm text-center text-slate-500 mb-8">Enter your credentials to continue</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Input */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
              <div className="relative">
                <Mail size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input
                  type="email"
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-12"
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
              <div className="relative">
                <Lock size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 h-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded border-slate-300" />
                <span className="text-slate-600">Remember me</span>
              </label>
              <a href="#" className="text-blue-600 hover:text-blue-700">Forgot password?</a>
            </div>

            {/* Submit Button */}
            <Button 
              type="submit"
              className={`w-full bg-${config.color}-600 hover:bg-${config.color}-700 h-12 text-base`}
            >
              Login to {config.title}
            </Button>
          </form>

          {/* Back Button */}
          <button
            onClick={() => setSelectedRole(null)}
            className="w-full mt-4 text-sm text-slate-600 hover:text-slate-900"
          >
            ← Back to portal selection
          </button>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-sm text-slate-400">
            Don't have an account? <a href="#" className="text-blue-600 hover:text-blue-700">Sign up</a>
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="w-full">
      {/* App Logo/Title */}
      <div className="text-center mb-12">
        <div className="w-24 h-24 bg-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
          <svg width="50" height="50" viewBox="0 0 40 40" fill="none">
            <path d="M20 8L12 12V20C12 25 16 29 20 32C24 29 28 25 28 20V12L20 8Z" stroke="white" strokeWidth="2" fill="white" fillOpacity="0.3"/>
          </svg>
        </div>
        <h1 className="text-4xl text-emerald-600 mb-3">Clean-Sweep</h1>
        <p className="text-lg text-slate-600">Municipal Waste Management System</p>
      </div>

      {/* Login Options */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* User Login */}
        <div className="bg-white border-2 border-emerald-200 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow flex flex-col">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
              <User size={40} className="text-emerald-600" />
            </div>
            <div>
              <h2 className="text-2xl text-slate-900 mb-2">Citizen Portal</h2>
              <p className="text-sm text-slate-500">Report and track civic waste issues</p>
            </div>
          </div>
          <ul className="text-sm text-slate-600 mb-6 space-y-2 flex-grow">
            <li className="flex items-start gap-2">
              <span className="text-emerald-600">✓</span>
              <span>Report waste management issues</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-600">✓</span>
              <span>Track complaint status</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-600">✓</span>
              <span>Find authorized dumpsites</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-600">✓</span>
              <span>Earn points and badges</span>
            </li>
          </ul>
          <Button 
            onClick={() => onLogin('user')}
            className="w-full bg-blue-600 hover:bg-blue-700 py-6 text-lg"
          >
            Login as Citizen
          </Button>
        </div>

        {/* Official Login */}
        <div className="bg-white border-2 border-blue-200 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow flex flex-col">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <ShieldCheck size={40} className="text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl text-slate-900 mb-2">Officials Portal</h2>
              <p className="text-sm text-slate-500">Manage complaints & analytics</p>
            </div>
          </div>
          <ul className="text-sm text-slate-600 mb-6 space-y-2 flex-grow">
            <li className="flex items-start gap-2">
              <span className="text-blue-600">✓</span>
              <span>AI-powered priority queue</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">✓</span>
              <span>Predictive analytics dashboard</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">✓</span>
              <span>Route optimization tools</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">✓</span>
              <span>Worker assignment management</span>
            </li>
          </ul>
          <Button 
            onClick={() => onLogin('official')}
            className="w-full bg-blue-600 hover:bg-blue-700 py-6 text-lg"
          >
            Login as Official
          </Button>
        </div>

        {/* Worker Login */}
        <div className="bg-white border-2 border-orange-200 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow flex flex-col">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mb-4">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-orange-600">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl text-slate-900 mb-2">Worker Portal</h2>
              <p className="text-sm text-slate-500">View and complete assigned tasks</p>
            </div>
          </div>
          <ul className="text-sm text-slate-600 mb-6 space-y-2 flex-grow">
            <li className="flex items-start gap-2">
              <span className="text-orange-600">✓</span>
              <span>View assigned tasks</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-orange-600">✓</span>
              <span>Navigate to locations</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-orange-600">✓</span>
              <span>Mark tasks as complete</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-orange-600">✓</span>
              <span>Track daily progress</span>
            </li>
          </ul>
          <div className="mt-auto">
            <Button 
              onClick={() => onLogin('worker')}
              className="w-full bg-blue-600 hover:bg-blue-700 py-6 text-lg"
            >
              Login as Worker
            </Button>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-12 text-center">
        <p className="text-sm text-slate-400">
          Choose your login portal to continue • Making our communities cleaner 🌱
        </p>
      </div>
    </div>
  );
}