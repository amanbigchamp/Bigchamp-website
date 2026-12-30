import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Mail,
  ShieldCheck,
  Loader2,
  LogOut,
  Wallet,
  Package,
  User as UserIcon,
  Cookie,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  QrCode,
  RefreshCw,
  LayoutDashboard,
  Menu,
  X,
  Calendar,
  Sparkles,
  GraduationCap,
  Award,
  HeartHandshake,
  Shield,
  BookOpen,
  Dumbbell,
  HelpCircle,
  Stethoscope,
  Building2,
  ArrowRight,
  Edit3,
  Trophy,
} from 'lucide-react';
import AspirantProfileWizard from './components/AspirantProfileWizard';
import SupportedAchieversPage from './components/SupportedAchieversPage';

const API_BASE = '/api/v1';

async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('bc_portal_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    throw new Error(data?.detail || data?.message || `Error (${res.status})`);
  }
  return data;
}

function rupees(paise) {
  return `₹${Math.round((paise || 0) / 100).toLocaleString('en-IN')}`;
}

function ApkiBariLogo({ size = 'md', dark = false }) {
  const sizes = {
    sm: 'w-9 h-9',
    md: 'w-11 h-11',
    lg: 'w-12 h-12',
  };
  return (
    <div className="flex items-center gap-3">
      <div
        className={`${sizes[size]} rounded-full overflow-hidden bg-white ring-2 ${dark ? 'ring-white/30' : 'ring-slate-200'
          } shadow-sm shrink-0 flex items-center justify-center p-0.5`}
      >
        <img
          src="/images/apki-bari-logo.jpg"
          alt="Aapki Bari"
          className="w-full h-full object-contain"
        />
      </div>
      <div>
        <span
          className={`font-bold text-lg tracking-tight block leading-none ${dark ? 'text-white' : 'text-[#0A1F44]'
            }`}
        >
          Aapki Bari
        </span>
        <span
          className={`text-[11px] font-medium block mt-1 ${dark ? 'text-orange-200' : 'text-[#138808]'
            }`}
        >
          Powered by Bigchamp
        </span>
      </div>
    </div>
  );
}

const ASPIRANT_PROGRAMS = [
  {
    id: 'scholarship-grant',
    track: 'study',
    trackLabel: 'Study & Exams',
    accentBorder: 'border-t-4 border-t-[#138808]',
    badgeClass: 'bg-emerald-50 text-[#138808] border-emerald-200',
    icon: GraduationCap,
    title: 'Merit & Study Scholarship Support',
    desc: 'Direct wallet credits, exam fee assistance, and study hub subsidies for UPSC, SSC, State PCS & academic scholars.',
    benefit: 'Wallet Grant & Fee Aid',
  },
  {
    id: 'army-defense-prep',
    track: 'army',
    trackLabel: 'Army & Defense',
    accentBorder: 'border-t-4 border-t-[#FF9933]',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
    icon: Shield,
    title: 'Agniveer & Defense Physical Prep Aid',
    desc: 'Subsidized running gear, ground training kits, and clean defense hostel stays near rally & academy centers.',
    benefit: '15% Member Gear Off + Stay Aid',
  },
  {
    id: 'athlete-physio',
    track: 'athlete',
    trackLabel: 'Athlete & Sports',
    accentBorder: 'border-t-4 border-t-[#0A1F44]',
    badgeClass: 'bg-blue-50 text-[#0A1F44] border-blue-200',
    icon: Dumbbell,
    title: 'Athlete Recovery, Physio & Turf Kit',
    desc: 'Priority sports physiotherapy sessions, injury rehab consultations, and match-grade footwear & apparel support.',
    benefit: 'Priority Medical & Physio Access',
  },
  {
    id: 'stay-medical-hub',
    track: 'all',
    trackLabel: 'All Aspirants',
    accentBorder: 'border-t-4 border-t-[#0A1F44]',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: Building2,
    title: 'Verified Stay & Medical Hub Network',
    desc: 'Show your Aapki Bari Digital Card at partner hostels, study libraries, and medical clinics for instant member rates.',
    benefit: 'Instant Card Check-in',
  },
];

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('bc_portal_token') || '');
  const [user, setUser] = useState(null);
  const [membership, setMembership] = useState(null);
  const [walletSummary, setWalletSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cookey, setCookey] = useState(null);
  const [portalProfile, setPortalProfile] = useState(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [loadingDashboard, setLoadingDashboard] = useState(false);

  // Login states (Card No -> Email OTP)
  const [step, setStep] = useState('card'); // 'card' | 'otp'
  const [cardNumber, setCardNumber] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [otp, setOtp] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Portal navigation & filters
  const [tab, setTab] = useState('overview'); // 'overview' | 'profile' | 'achievers'
  const [publicView, setPublicView] = useState('login'); // 'login' | 'achievers'
  const [trackFilter, setTrackFilter] = useState('all'); // 'all' | 'army' | 'athlete' | 'study'
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const loadPortalData = async () => {
    setLoadingDashboard(true);
    try {
      const [me, mem, wSum, wTx, ordRes, ck, prof] = await Promise.all([
        apiFetch('/auth/me'),
        apiFetch('/membership/status').catch(() => null),
        apiFetch('/wallet/me').catch(() => null),
        apiFetch('/wallet/me/transactions?skip=0&limit=50').catch(() => null),
        apiFetch('/orders/my').catch(() => null),
        apiFetch('/cookey/active').catch(() => null),
        apiFetch('/portal/profile').catch(() => null),
      ]);
      setUser(me);
      setMembership(mem);
      setWalletSummary(wSum);
      setTransactions(wTx?.items || wSum?.recent_transactions || []);
      setOrders(ordRes?.items || []);
      setCookey(ck);
      setPortalProfile(prof);
    } catch {
      localStorage.removeItem('bc_portal_token');
      setToken('');
      setUser(null);
    } finally {
      setLoadingDashboard(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadPortalData();
    }
  }, [token]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await apiFetch('/auth/member-card/send-otp', {
        method: 'POST',
        body: JSON.stringify({ card_number: cardNumber.trim() }),
      });
      setMaskedEmail(res.masked_email || 'your registered email');
      setDevOtp(res.dev_otp || '');
      setStep('otp');
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await apiFetch('/auth/member-card/verify-login', {
        method: 'POST',
        body: JSON.stringify({ card_number: cardNumber.trim(), otp: otp.trim() }),
      });
      localStorage.setItem('bc_portal_token', res.access_token);
      setToken(res.access_token);
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('bc_portal_token');
    setToken('');
    setUser(null);
    setMembership(null);
    setStep('card');
    setOtp('');
    setDevOtp('');
  };

  // ============================================================================
  // PORTAL LOGIN: Full-Screen Official Indian Aspirant Portal
  // ============================================================================
  if (!token) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-orange-100/80 via-white to-emerald-100/80 relative overflow-hidden">
        {/* Subtle Architectural Dot Grid */}
        <div
          className="absolute inset-0 opacity-[0.08] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(#0A1F44 1.1px, transparent 1.1px)', backgroundSize: '24px 24px' }}
        />
        {/* Visible Tiranga Aurora Glows */}
        <div className="absolute -top-28 -left-28 w-[480px] h-[480px] rounded-full bg-[#FF9933]/35 blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-28 -right-28 w-[480px] h-[480px] rounded-full bg-[#138808]/30 blur-[100px] pointer-events-none" />

        {/* Clearly Visible Ashoka-Chakra Watermark (Top-Right) */}
        <svg
          viewBox="0 0 200 200"
          className="absolute right-[-40px] top-16 w-[430px] h-[430px] text-[#0A1F44]/[0.11] pointer-events-none"
          fill="none"
          stroke="currentColor"
        >
          <circle cx="100" cy="100" r="88" strokeWidth="4.5" />
          <circle cx="100" cy="100" r="16" strokeWidth="3.5" />
          {Array.from({ length: 24 }).map((_, i) => {
            const angle = (i * 15 * Math.PI) / 180;
            const x2 = 100 + 86 * Math.cos(angle);
            const y2 = 100 + 86 * Math.sin(angle);
            return <line key={i} x1="100" y1="100" x2={x2} y2={y2} strokeWidth="2" />;
          })}
        </svg>

        {/* Apki Bari Logo Watermark (Bottom-Center) */}
        <img
          src="/images/apki-bari-logo.jpg"
          alt=""
          aria-hidden="true"
          className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] object-contain opacity-[0.18] mix-blend-multiply pointer-events-none select-none"
        />

        {/* Top Tiranga Ribbon */}
        <div className="h-1 w-full tiranga-strip shrink-0 relative z-10" />

        {/* Official Portal Top Bar */}
        <header className="relative z-10 bg-white/85 backdrop-blur-md border-b border-slate-200/70">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-10 lg:px-16 h-16 flex items-center justify-between gap-4">
            <ApkiBariLogo size="sm" dark={false} />

            <button
              type="button"
              onClick={() => setPublicView(publicView === 'achievers' ? 'login' : 'achievers')}
              className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full text-xs font-semibold border transition cursor-pointer shrink-0 ${publicView === 'achievers'
                  ? 'bg-[#0A1F44] text-white border-[#0A1F44]'
                  : 'bg-white text-[#0A1F44] border-slate-200 hover:border-[#0A1F44]'
                }`}
            >
              <Trophy className="w-3.5 h-3.5 text-[#FF9933]" />
              <span>{publicView === 'achievers' ? 'Aspirant Sign In' : 'Supported Champions'}</span>
            </button>
          </div>
        </header>

        {publicView === 'achievers' ? (
          <main className="relative z-10 flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-10 lg:px-16 py-5 lg:py-7">
            <SupportedAchieversPage onBack={() => setPublicView('login')} />
          </main>
        ) : (
          <main className="relative z-10 flex-1 max-w-[1400px] w-full mx-auto px-6 sm:px-10 lg:px-16 py-12 lg:py-20 grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            {/* Left Concise Aspirant Context */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A1F44]">
                  Aapki Bari • Har Yuva Ki Taiyari
                </p>
                <div className="h-1 w-20 rounded-full tiranga-strip" />
              </div>

              <div className="space-y-4">
                <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold text-[#0A1F44] leading-[1.12] tracking-tight">
                  Mehnat Aapki, Saath Hamara — Ab{' '}
                  <span className="text-[#FF9933]">Aapki</span>{' '}
                  <span className="text-[#138808]">Bari</span> Hai!
                </h1>
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  Scholarships, training support &amp; sports physio for India&apos;s Army, Athlete, and Study aspirants — in one verified portal.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-semibold">
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 border border-slate-200/90 text-[#0A1F44] shadow-sm">
                  <Shield className="w-4 h-4 text-[#FF9933]" /> Army &amp; Defense
                </span>
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 border border-slate-200/90 text-[#0A1F44] shadow-sm">
                  <Dumbbell className="w-4 h-4 text-[#0A1F44]" /> Sports &amp; Athletes
                </span>
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 border border-slate-200/90 text-[#0A1F44] shadow-sm">
                  <GraduationCap className="w-4 h-4 text-[#138808]" /> Study &amp; Scholarships
                </span>
              </div>
            </div>

            {/* Right Login Card */}
            <div className="lg:col-span-5">
              <div className="max-w-md w-full lg:ml-auto bg-white/95 backdrop-blur-md rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-200/60 overflow-hidden">
                <div className="h-1.5 w-full tiranga-strip" />

                <div className="p-8 space-y-6">
                  {/* Step Indicator */}
                  <div className="flex items-center gap-2 text-[11px] font-semibold">
                    <span
                      className={`px-3 py-1 rounded-full ${step === 'card'
                        ? 'bg-[#0A1F44] text-white'
                        : 'bg-emerald-50 text-[#138808] border border-emerald-200'
                        }`}
                    >
                      1. Aspirant Card No.
                    </span>
                    <span className="text-slate-300">→</span>
                    <span
                      className={`px-3 py-1 rounded-full ${step === 'otp'
                        ? 'bg-[#0A1F44] text-white'
                        : 'bg-slate-100 text-slate-500'
                        }`}
                    >
                      2. Email OTP
                    </span>
                  </div>

                  <div className="border-b border-slate-100 pb-4">
                    <h2 className="text-2xl font-bold text-[#0A1F44]">
                      {step === 'card' ? 'Aspirant Sign In' : 'Email OTP Verification'}
                    </h2>
                    <p className="text-xs text-slate-500 mt-1.5">
                      {step === 'card'
                        ? 'Enter your Aapki Bari / Bigchamp Membership Card Number to receive an OTP on your registered email.'
                        : `Enter the 6-digit OTP sent to ${maskedEmail}`}
                    </p>
                  </div>

                  {authError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                      {authError}
                    </div>
                  )}

                  {step === 'card' ? (
                    <form onSubmit={handleSendOtp} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Membership / Aspirant Card Number
                        </label>
                        <div className="relative">
                          <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value.toUpperCase())}
                            placeholder="BC-20261206-XXXX"
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 font-mono text-sm uppercase tracking-wider text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0A1F44]/15 focus:border-[#0A1F44]"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={authLoading}
                        className="w-full py-3 px-4 rounded-xl bg-[#0A1F44] hover:bg-[#071630] text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60 shadow-sm"
                      >
                        {authLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Mail className="w-4 h-4 text-[#FF9933]" />
                        )}
                        Send Email OTP
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleVerifyOtp} className="space-y-4">
                      {devOtp && (
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#138808] flex items-center justify-between">
                          <span>Dev Mode OTP:</span>
                          <code className="font-mono font-bold text-sm">{devOtp}</code>
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          6-Digit Email OTP
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={6}
                          value={otp}
                          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                          placeholder="••••••"
                          className="w-full px-4 py-3 rounded-xl border border-slate-300 font-mono text-center text-lg tracking-[0.35em] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#138808]/20 focus:border-[#138808]"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={authLoading}
                        className="w-full py-3 px-4 rounded-xl bg-[#138808] hover:bg-[#0f6e06] text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60 shadow-sm"
                      >
                        {authLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <ShieldCheck className="w-4 h-4" />
                        )}
                        Verify &amp; Enter Portal
                      </button>

                      <div className="flex items-center justify-between text-xs pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setStep('card');
                            setOtp('');
                            setAuthError('');
                          }}
                          className="text-slate-500 hover:text-[#0A1F44] font-medium"
                        >
                          ← Change Card No.
                        </button>
                        <button
                          type="button"
                          onClick={handleSendOtp}
                          disabled={authLoading}
                          className="text-[#0A1F44] hover:underline font-semibold"
                        >
                          Resend OTP
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Aapki Bari • Jai Hind</span>
                    <span className="font-semibold text-[#0A1F44]">Powered by Bigchamp</span>
                  </div>
                </div>
              </div>
            </div>
          </main>
        )}
      </div>
    );
  }

  // ============================================================================
  // AUTHENTICATED ASPIRANT PORTAL SHELL
  // ============================================================================
  const walletBal = ((walletSummary?.wallet?.balance_paise || 0) / 100).toLocaleString('en-IN');
  const validTill = membership?.valid_till
    ? new Date(membership.valid_till).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    : 'Active';

  const handleSavePortalProfile = async (payload) => {
    const saved = await apiFetch('/portal/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    setPortalProfile(saved);
    setEditingProfile(false);
    loadPortalData();
  };

  const navItems = [
    { id: 'overview', label: 'Dashboard & ID Card', icon: LayoutDashboard },
    { id: 'profile', label: 'My Aspirant Profile', icon: UserIcon },
    { id: 'achievers', label: 'Supported Champions', icon: Trophy },
  ];

  const filteredPrograms =
    trackFilter === 'all'
      ? ASPIRANT_PROGRAMS
      : ASPIRANT_PROGRAMS.filter((p) => p.track === trackFilter || p.track === 'all');

  // Gate 1: Initial load after login before deciding onboarding vs dashboard
  if (loadingDashboard && !portalProfile) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <div className="h-1.5 w-full tiranga-strip" />
        <div className="flex-1 flex items-center justify-center gap-2.5 text-sm font-medium text-slate-600">
          <Loader2 className="w-5 h-5 animate-spin text-[#0A1F44]" />
          Loading your Aapki Bari account...
        </div>
      </div>
    );
  }

  // Gate 2: Standalone Modern Onboarding BEFORE entering the Portal Dashboard
  if (portalProfile && !portalProfile.profile_completed) {
    return (
      <AspirantProfileWizard
        standalone
        isFirstTime
        initialProfile={portalProfile}
        onSave={handleSavePortalProfile}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white flex">
      {/* Left Sidebar (Desktop Sticky) */}
      <aside className="hidden lg:flex w-64 bg-[#0A1F44] text-white flex-col justify-between shrink-0 sticky top-0 h-screen z-30">
        <div>
          <div className="h-1.5 w-full tiranga-strip" />
          <div className="h-16 px-5 border-b border-white/10 flex items-center">
            <ApkiBariLogo size="sm" dark />
          </div>

          <div className="px-5 pt-5 pb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-orange-200/80">
              Aspirant Portal
            </span>
          </div>

          <nav className="px-3 space-y-1">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${active
                    ? 'bg-white text-[#0A1F44] shadow-sm'
                    : 'text-slate-200 hover:text-white hover:bg-white/10'
                    }`}
                >
                  <item.icon
                    className={`w-4 h-4 ${active ? 'text-[#FF9933]' : 'text-slate-300'}`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-3 bg-black/15">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-xs font-bold text-orange-200 shrink-0">
              {(user?.full_name || 'A').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-xs text-white truncate">
                {user?.full_name || 'Aspirant'}
              </p>
              <p className="text-[11px] text-emerald-300 font-mono truncate">
                {membership?.card_number || cardNumber}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold text-slate-100 flex items-center justify-center gap-2 transition"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-64 bg-[#0A1F44] text-white h-full flex flex-col justify-between z-10">
            <div>
              <div className="h-1.5 w-full tiranga-strip" />
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <ApkiBariLogo size="sm" dark />
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="text-slate-300 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="p-3 space-y-1">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold ${tab === item.id ? 'bg-white text-[#0A1F44]' : 'text-slate-200'
                      }`}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
            <div className="p-4 border-t border-white/10">
              <button
                onClick={handleLogout}
                className="w-full py-2 rounded-xl bg-white/10 text-xs font-semibold flex items-center justify-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Portal Content */}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        <div className="h-1 w-full tiranga-strip lg:hidden" />
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/70 px-6 sm:px-10 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-slate-200 text-slate-700"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-sm font-bold text-[#0A1F44]">
                {navItems.find((n) => n.id === tab)?.label}
              </h2>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Aapki Bari • National Aspirant Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#138808] text-[11px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#138808]" />
              {membership?.is_active ? 'Verified Aspirant' : membership?.status || 'Aspirant'}
            </span>
            <button
              onClick={loadPortalData}
              className="p-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loadingDashboard ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </header>

        <main className="relative z-10 px-6 sm:px-10 py-8 sm:py-10 max-w-6xl w-full mx-auto space-y-10">
          {loadingDashboard && !user ? (
            <div className="py-20 flex items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin text-[#0A1F44]" /> Loading Aapki Bari Portal...
            </div>
          ) : editingProfile ? (
            <AspirantProfileWizard
              initialProfile={portalProfile}
              isFirstTime={false}
              onSave={handleSavePortalProfile}
              onCancel={() => setEditingProfile(false)}
            />
          ) : tab === 'profile' ? (
            <div className="space-y-8">
              {/* Open Profile Hero (No Box) */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-6 border-b border-slate-200/80">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-full overflow-hidden bg-white border-2 border-white shadow-md shrink-0 flex items-center justify-center">
                    {portalProfile?.live_photo || membership?.live_photo || user?.live_photo ? (
                      <img
                        src={portalProfile?.live_photo || membership?.live_photo || user?.live_photo}
                        alt="Aspirant"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <UserIcon className="w-8 h-8 text-slate-400" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-bold text-[#0A1F44]">
                      {portalProfile?.full_name || user?.full_name || 'Aspirant'}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className="font-mono text-xs font-semibold text-slate-600">
                        {membership?.card_number || cardNumber}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-700 text-[11px] font-bold">
                        {portalProfile?.track || '-'} • {portalProfile?.gender || '-'} • {portalProfile?.sub_track || '-'}
                        {portalProfile?.sport_role ? ` (${portalProfile.sport_role})` : ''}
                      </span>
                      {portalProfile?.age_category && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#138808] text-[11px] font-bold">
                          {portalProfile.age_category} ({portalProfile.age} yrs)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setEditingProfile(true)}
                  className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0A1F44] text-white text-xs font-semibold hover:bg-[#071630] shadow-sm transition"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit Profile
                </button>
              </div>

              {/* Clean Open Sections with Hairline Dividers (No Boxes) */}
              <div className="grid md:grid-cols-2 gap-x-12 gap-y-8">
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Identity &amp; Region
                  </h4>
                  <div className="divide-y divide-slate-200/70 text-sm">
                    <div className="py-3 flex justify-between gap-4">
                      <span className="text-slate-500">Date of Birth</span>
                      <span className="font-semibold text-slate-900">{portalProfile?.dob || '-'}</span>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <span className="text-slate-500">Mobile</span>
                      <span className="font-semibold text-slate-900">{portalProfile?.mobile || user?.mobile || '-'}</span>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <span className="text-slate-500">Email</span>
                      <span className="font-semibold text-slate-900">{user?.email || '-'}</span>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <span className="text-slate-500">Location</span>
                      <span className="font-semibold text-slate-900 text-right">
                        {portalProfile?.district || '-'}, {portalProfile?.state || '-'} ({portalProfile?.pincode || '-'})
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Qualification &amp; Education
                  </h4>
                  <div className="divide-y divide-slate-200/70 text-sm">
                    <div className="py-3 flex justify-between gap-4">
                      <span className="text-slate-500">Qualification</span>
                      <span className="font-semibold text-slate-900">{portalProfile?.qualification || '-'}</span>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <span className="text-slate-500">School / College</span>
                      <span className="font-semibold text-slate-900 text-right">{portalProfile?.institution || '-'}</span>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <span className="text-slate-500">Class / Course</span>
                      <span className="font-semibold text-slate-900">{portalProfile?.current_class || '-'}</span>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <span className="text-slate-500">Year</span>
                      <span className="font-semibold text-slate-900">{portalProfile?.passing_year || '-'}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-200/80 grid md:grid-cols-2 gap-8">
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Currently Doing &amp; Future Goal
                  </h4>
                  <p className="text-sm text-slate-700 pt-1">
                    <span className="text-slate-500">Currently:</span>{' '}
                    <span className="font-medium text-slate-900">{portalProfile?.current_activity || '-'}</span>
                  </p>
                  <p className="text-base font-bold text-[#0A1F44]">
                    Goal: {portalProfile?.future_goal || '-'}
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Achievements
                  </h4>
                  <p className="text-sm text-slate-700 pt-1 whitespace-pre-line">
                    {portalProfile?.achievements || 'No achievements added yet.'}
                  </p>
                </div>
              </div>
            </div>
          ) : tab === 'overview' ? (
            <div className="space-y-10">
              {/* Open Welcome Header (No Box) */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-slate-200/80">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FF9933]">
                    Jai Hind, {user?.full_name?.split(' ')[0] || 'Champion'} • Aapki Bari
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-[#0A1F44] tracking-tight">
                    Ab Aapki Bari Hai — Sapno Ko Sach Karne Ki!
                  </h3>
                  <div className="h-1 w-20 rounded-full tiranga-strip" />
                </div>
                <button
                  onClick={() => setTab('profile')}
                  className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0A1F44] hover:bg-[#071630] text-white text-xs font-semibold transition shadow-sm"
                >
                  <UserIcon className="w-4 h-4 text-[#FF9933]" />
                  View Full Profile
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Open Horizontal Stats Strip (No Separate Boxes) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-0 sm:divide-x sm:divide-slate-200/80 py-2">
                <div className="sm:pr-6">
                  <span className="text-xs font-medium text-slate-500">Aspirant Track</span>
                  <p className="text-2xl font-bold text-[#0A1F44] mt-1">
                    {portalProfile?.track || 'Aspirant'}{' '}
                    <span className="text-orange-600">{portalProfile?.sub_track ? `• ${portalProfile.sub_track}` : ''}</span>
                  </p>
                </div>
                <div className="sm:px-8">
                  <span className="text-xs font-medium text-slate-500">Age Category (Auto from DOB)</span>
                  <p className="text-2xl font-bold text-[#0A1F44] mt-1">
                    {portalProfile?.age_category || '-'}
                  </p>
                </div>
                <div className="sm:pl-8">
                  <span className="text-xs font-medium text-slate-500">Aspirant Pass Validity</span>
                  <p className="text-2xl font-bold text-[#138808] mt-1">
                    {membership?.remaining_days ?? 0} days left
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Digital Aspirant Card */}
                <div className="lg:col-span-6 rounded-3xl overflow-hidden bg-gradient-to-br from-[#071536] via-[#0A1F44] to-[#132c63] text-white border border-slate-800 shadow-xl">
                  <div className="h-1.5 w-full tiranga-strip" />
                  <div className="p-6 sm:p-7">
                    <div className="flex items-center justify-between mb-6">
                      <ApkiBariLogo size="sm" dark />
                      <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        {membership?.is_active ? 'Verified Aspirant' : membership?.status || 'Aspirant'}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-800 border border-white/20 shrink-0 flex items-center justify-center shadow-inner">
                        {portalProfile?.live_photo || membership?.live_photo || user?.live_photo ? (
                          <img
                            src={portalProfile?.live_photo || membership?.live_photo || user?.live_photo}
                            alt="Aspirant"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <UserIcon className="w-7 h-7 text-slate-300" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-base font-bold truncate">{portalProfile?.full_name || user?.full_name || 'Aspirant'}</p>
                        <p className="font-mono text-xs text-orange-200 mt-0.5">
                          {membership?.card_number || cardNumber}
                        </p>
                        {(portalProfile?.dob || membership?.dob || user?.dob) && (
                          <p className="text-[11px] text-slate-300 mt-1 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            DOB: {portalProfile?.dob || membership?.dob || user?.dob}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {portalProfile?.track ? (
                        <>
                          <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-orange-200">
                            {portalProfile.track} • {portalProfile.sub_track}
                          </span>
                          <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-white">
                            {portalProfile.gender}
                          </span>
                          {portalProfile.age_category && (
                            <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200">
                              {portalProfile.age_category}
                            </span>
                          )}
                          {portalProfile.district && (
                            <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-slate-200">
                              {portalProfile.district}, {portalProfile.state}
                            </span>
                          )}
                        </>
                      ) : (
                        <>
                          <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-orange-200">
                            Army &amp; Defense
                          </span>
                          <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-white">
                            Athlete
                          </span>
                          <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-emerald-200">
                            Student Scholar
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex justify-between items-center pt-4 border-t border-white/10 text-xs text-slate-300">
                      <span className="flex items-center gap-1.5">
                        <QrCode className="w-4 h-4 text-emerald-400" /> Official Aspirant Pass
                      </span>
                      <span>Valid Till: {validTill}</span>
                    </div>
                  </div>
                </div>

                {/* Open Profile Summary List (No Box) */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
                    <h3 className="text-sm font-bold text-[#0A1F44]">Quick Details</h3>
                    <button
                      onClick={() => setEditingProfile(true)}
                      className="text-xs font-semibold text-[#0A1F44] hover:underline"
                    >
                      Edit Profile →
                    </button>
                  </div>
                  <div className="divide-y divide-slate-200/70 text-sm">
                    <div className="py-3 flex justify-between gap-4">
                      <span className="text-slate-500">Full Name</span>
                      <span className="font-semibold text-slate-900 text-right">{portalProfile?.full_name || user?.full_name || '-'}</span>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <span className="text-slate-500">Region</span>
                      <span className="font-semibold text-slate-900 text-right">
                        {portalProfile?.district ? `${portalProfile.district}, ${portalProfile.state}` : '-'}
                      </span>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <span className="text-slate-500">Mobile</span>
                      <span className="font-semibold text-slate-900 text-right">{portalProfile?.mobile || user?.mobile || '-'}</span>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <span className="text-slate-500">Goal</span>
                      <span className="font-semibold text-[#0A1F44] text-right">{portalProfile?.future_goal || '-'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : tab === 'achievers' ? (
            <SupportedAchieversPage showBackButton={false} />
          ) : null}
        </main>
      </div>
    </div>
  );
}
