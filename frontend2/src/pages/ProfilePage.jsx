import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  User as UserIcon,
  Wallet,
  Package,
  Sparkles,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { authApi } from '../services/apiClient';

export default function ProfilePage({
  user,
  walletBalancePaise = 0,
  isMemberActive = false,
  onUserUpdated,
  onOpenAuth,
  onNavigate,
}) {
  const [fullName, setFullName] = useState(user?.full_name || user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || user.name || '');
      setEmail(user.email || '');
      setMobile(user.mobile || '');
    }
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-6 py-16 bg-white">
        <div className="max-w-md w-full rounded-3xl border border-gray-200 p-8 text-center shadow-sm">
          <ShieldCheck className="w-12 h-12 text-[#1a1a21] mx-auto mb-3" />
          <h2 className="font-display text-2xl font-bold text-[#1a1a21]">Sign In to View Profile</h2>
          <p className="text-xs text-gray-500 mt-2 mb-6">
            Manage your Bigchamp account details, wallet, orders, and Digital Membership Card.
          </p>
          <button
            onClick={onOpenAuth}
            className="w-full py-3 rounded-full bg-[#1a1a21] text-white text-sm font-semibold"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  const handleSave = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Full name cannot be empty.');
      return;
    }
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const payload = { full_name: fullName.trim() };
      if (email.trim() && email.trim() !== user?.email) {
        payload.email = email.trim();
      }
      const updated = await authApi.updateProfile(payload);
      if (onUserUpdated) onUserUpdated({ ...user, ...updated });
      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const walletRupees = (walletBalancePaise / 100).toLocaleString('en-IN');

  return (
    <div className="min-h-[80vh] bg-white">
      <section className="bg-gradient-to-br from-[#f6f8fb] via-white to-[#eef4f2] border-b border-gray-100 py-8 lg:py-10">
        <div className="max-w-[1100px] mx-auto px-6">
          <button
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[#1a1a21] mb-2 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Overview
          </button>
          <h1 className="font-display text-3xl lg:text-4xl font-semibold text-[#1a1a21]">
            My Profile
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Manage your account information and jump to Wallet, Orders, or Digital Membership.
          </p>
        </div>
      </section>

      <section className="max-w-[1100px] mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Quick Account Overview & Links */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl border border-gray-200 bg-[#fafafa] p-6 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#1a1a21] text-white font-display font-bold text-xl flex items-center justify-center shrink-0 overflow-hidden">
              {user.live_photo ? (
                <img src={user.live_photo} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                (fullName || 'B')[0].toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-[#1a1a21] truncate">
                {fullName || 'Bigchamp Member'}
              </h2>
              <p className="text-xs text-gray-500 truncate">{email || mobile}</p>
              <span
                className={`inline-block mt-1.5 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                  isMemberActive
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                {isMemberActive ? 'Active Member' : 'Free Account'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <button
              onClick={() => onNavigate('/wallet')}
              className="w-full p-4 rounded-2xl border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-between transition text-left"
            >
              <span className="flex items-center gap-3">
                <Wallet className="w-5 h-5 text-emerald-600" />
                <span>
                  <span className="block text-xs font-bold text-[#1a1a21]">My Wallet</span>
                  <span className="block text-[11px] text-gray-500">Balance &amp; transactions</span>
                </span>
              </span>
              <span className="font-display text-base font-bold text-[#1a1a21]">₹{walletRupees}</span>
            </button>

            <button
              onClick={() => onNavigate('/orders')}
              className="w-full p-4 rounded-2xl border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-between transition text-left"
            >
              <span className="flex items-center gap-3">
                <Package className="w-5 h-5 text-[#1a1a21]" />
                <span>
                  <span className="block text-xs font-bold text-[#1a1a21]">My Orders</span>
                  <span className="block text-[11px] text-gray-500">Track orders &amp; receipts</span>
                </span>
              </span>
              <span className="text-xs font-semibold text-gray-400">View →</span>
            </button>

            <button
              onClick={() => onNavigate('/membership')}
              className="w-full p-4 rounded-2xl border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-between transition text-left"
            >
              <span className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-amber-600" />
                <span>
                  <span className="block text-xs font-bold text-[#1a1a21]">Digital Membership</span>
                  <span className="block text-[11px] text-gray-500">
                    {isMemberActive ? 'View verified pass' : 'Activate 15% storewide savings'}
                  </span>
                </span>
              </span>
              <span className="text-xs font-semibold text-gray-400">Open →</span>
            </button>
          </div>
        </div>

        {/* Right: Edit Profile Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 space-y-5"
        >
          <h3 className="font-display text-xl font-bold text-[#1a1a21] flex items-center gap-2">
            <UserIcon className="w-5 h-5" /> Account Details
          </h3>

          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}
          {success && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> {success}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1a1a21]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1a1a21]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Mobile</label>
              <input
                type="tel"
                disabled
                value={mobile}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-500 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-full bg-[#1a1a21] hover:bg-black text-white text-xs font-semibold inline-flex items-center gap-2 transition disabled:opacity-60"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Save Profile
          </button>
        </form>
      </section>
    </div>
  );
}
