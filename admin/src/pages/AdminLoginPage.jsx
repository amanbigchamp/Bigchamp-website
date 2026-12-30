import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAdminAuthStore } from '../store/adminAuthStore';
import { ShieldAlert, ArrowRight, Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('admin@bigchamp.in');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();
  const { login, isLoading } = useAdminAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password) {
      setErrorMessage('Please enter both email and password.');
      return;
    }

    const result = await login(email, password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setErrorMessage(result.error || 'Invalid credentials. Access denied.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-[#f4f7fb] relative overflow-hidden">
      {/* Subtle ambient background */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 15% 15%, rgba(47, 125, 148, 0.08) 0%, transparent 45%), radial-gradient(circle at 85% 85%, rgba(24, 56, 78, 0.08) 0%, transparent 45%)',
        }}
      />

      <div className="relative z-10 w-full max-w-[420px] rounded-3xl bg-white border border-slate-200/90 shadow-[0_20px_60px_-15px_rgba(24,56,78,0.14)] overflow-hidden">
        {/* Top brand accent */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#18384e] via-[#2f7d94] to-[#18384e]" />

        <div className="p-6 sm:p-8">
          <div className="mb-7 text-center">
            <img
              src="/assets/bigchamp-wordmark.png"
              alt="Bigchamp"
              className="h-12 w-auto mx-auto mb-4 object-contain"
            />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200/80 text-[10px] font-bold uppercase tracking-[0.16em] text-[#18384e] mb-3">
              <Lock className="w-3 h-3 text-[#2f7d94]" /> Admin Control Center
            </span>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Welcome Back
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Sign in to manage store, orders, memberships &amp; portal
            </p>
          </div>

          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2.5">
              <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="admin@bigchamp.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
            />

            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-[30px] p-1.5 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                className="w-full h-11 rounded-xl text-sm font-semibold shadow-sm"
                isLoading={isLoading}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Sign In to Dashboard
              </Button>
            </div>
          </form>

          <div className="mt-7 pt-5 border-t border-slate-100 flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Bigchamp Sports, Student &amp; Defense Platform</span>
          </div>
        </div>
      </div>
    </div>
  );
}
