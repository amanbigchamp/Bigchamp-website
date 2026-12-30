import React, { useState } from 'react';
import { X, Loader2, ShieldCheck, LogOut, Package, Sparkles } from 'lucide-react';
import { authApi, setAuthTokens } from '../services/apiClient';

export default function AuthModal({
  open,
  onClose,
  user,
  onAuthSuccess,
  onLogout,
  onNavigate,
  initialMode = 'login',
}) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await authApi.login(identifier.trim(), password);
      setAuthTokens({
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        user: data.user,
      });
      onAuthSuccess(data.user);
      onClose();
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() && !mobile.trim()) {
      setError('Please enter at least an email or 10-digit mobile number.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please enter the same password twice.');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        full_name: fullName.trim(),
        password,
        email: email.trim() || null,
        mobile: mobile.trim() || null,
        identifier: email.trim() || mobile.trim(),
      };
      const data = await authApi.register(payload);
      if (data.access_token) {
        setAuthTokens({
          access_token: data.access_token,
          refresh_token: data.refresh_token,
          user: data.user,
        });
        onAuthSuccess(data.user);
        onClose();
      } else {
        // Fallback if backend returns user without token: auto-login
        const loginRes = await authApi.login(payload.identifier, password);
        setAuthTokens({
          access_token: loginRes.access_token,
          refresh_token: loginRes.refresh_token,
          user: loginRes.user,
        });
        onAuthSuccess(loginRes.user);
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  // Logged-in Account View
  if (user) {
    return (
      <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl max-w-md w-full p-7 relative shadow-2xl border border-gray-100">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-[#1a1a21] text-white font-display font-bold text-lg flex items-center justify-center">
              {(user.name || user.full_name || 'B')[0].toUpperCase()}
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-[#1a1a21]">
                {user.name || user.full_name || 'Bigchamp Member'}
              </h3>
              <p className="text-xs text-gray-500">
                {user.email || user.mobile}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#f5f5f7] p-4 mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-semibold text-[#1a1a21]">
                Membership Status
              </span>
            </div>
            <span className="text-xs font-bold uppercase px-2.5 py-1 rounded-full bg-white text-[#1a1a21] border border-gray-200">
              {user.membership_status || 'FREE'}
            </span>
          </div>

          <div className="space-y-2.5">
            <button
              onClick={() => {
                onClose();
                onNavigate('/orders');
              }}
              className="w-full py-3 px-4 rounded-2xl bg-[#1a1a21] hover:bg-black text-white text-xs font-semibold flex items-center justify-center gap-2 transition"
            >
              <Package className="w-4 h-4" /> My Orders &amp; Payments
            </button>
            <button
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="w-full py-3 px-4 rounded-2xl border border-gray-200 hover:bg-gray-50 text-rose-600 text-xs font-semibold flex items-center justify-center gap-2 transition"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-7 relative shadow-2xl border border-gray-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold mb-2">
          <ShieldCheck className="w-4 h-4" /> Bigchamp Account
        </div>
        <h3 className="font-display text-2xl font-bold text-[#1a1a21] mb-4">
          {mode === 'login' ? 'Sign In to Bigchamp' : 'Create Your Account'}
        </h3>

        {/* Tabs */}
        <div className="grid grid-cols-2 gap-1.5 bg-[#f5f5f7] p-1 rounded-full mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2 rounded-full text-xs font-semibold transition ${
              mode === 'login' ? 'bg-white text-[#1a1a21] shadow-sm' : 'text-gray-500'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-2 rounded-full text-xs font-semibold transition ${
              mode === 'register' ? 'bg-white text-[#1a1a21] shadow-sm' : 'text-gray-500'
            }`}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {error}
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Email or Mobile Number
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or 9876543210"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1a1a21]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1a1a21]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-[#1a1a21] hover:bg-black text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Sign In
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1a1a21]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1a1a21]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Mobile
                </label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="9876543210"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1a1a21]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Password (min 6 chars)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1a1a21]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1a1a21]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-[#1a1a21] hover:bg-black text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Account
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
