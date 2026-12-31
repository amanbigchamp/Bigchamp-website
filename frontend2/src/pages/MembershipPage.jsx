import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Shield,
  ShieldAlert,
  CheckCircle2,
  Loader2,
  CreditCard,
  Sparkles,
  QrCode,
  User as UserIcon,
  ExternalLink,
  Copy,
  Check,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { membershipApi, paymentApi } from '../services/apiClient';

export default function MembershipPage({
  user,
  onOpenAuth,
  onMembershipActivated,
  onNavigate,
}) {
  const [settings, setSettings] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showFlashModal, setShowFlashModal] = useState(false);
  const [copiedCard, setCopiedCard] = useState(false);

  // Member identity details required for Digital Card
  const [dob, setDob] = useState('');
  const [livePhoto, setLivePhoto] = useState('');
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [s, st] = await Promise.all([
        membershipApi.getSettings().catch(() => null),
        user ? membershipApi.getStatus().catch(() => null) : Promise.resolve(null),
      ]);
      if (s) setSettings(s);
      setStatus(st);
      if (st?.dob) setDob(st.dob);
      if (st?.live_photo) setLivePhoto(st.live_photo);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    paymentApi.loadRazorpayScript();
    loadData();
    return () => stopCamera();
  }, [user]);

  const startCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCameraError('Camera access denied or unavailable. You can upload a photo instead.');
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    const size = 360;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const vw = video.videoWidth || size;
    const vh = video.videoHeight || size;
    const minSide = Math.min(vw, vh);
    const sx = (vw - minSide) / 2;
    const sy = (vh - minSide) / 2;
    ctx.drawImage(video, sx, sy, minSide, minSide, 0, 0, size, size);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    setLivePhoto(dataUrl);
    stopCamera();
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 360;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        setLivePhoto(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const isActive = Boolean(
    user && (status?.is_active || user?.has_membership || user?.membership_status === 'ACTIVE')
  );
  const priceInr = settings?.price_inr ?? 100;
  const validityDays = settings?.validity_days ?? 334;
  const displayName = settings?.display_name || 'BIGCHAMP Athlete Club';
  const benefits = settings?.benefits || [
    'Member-exclusive 15% pricing across all Bigchamp store gear and apparel',
    'QR privilege check-in at affiliated sports dormitories and physio centers',
    'Priority access and participation in athletic community events',
  ];

  const cardNumber =
    status?.card_number ||
    (user?.referral_code
      ? `BC-${user.referral_code}`
      : `BC-${(user?.id || user?._id || 'MEMBER').slice(-8).toUpperCase()}`);

  const formattedExpiry = status?.valid_till
    ? new Date(status.valid_till).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : isActive
    ? `${validityDays}-Day Active Pass`
    : 'Not Active';

  const handleActivate = async () => {
    if (!user) {
      onOpenAuth();
      return;
    }

    setPaying(true);
    setError('');
    setSuccessMsg('');
    try {
      const ready = await paymentApi.loadRazorpayScript();
      if (!ready || !window.Razorpay) {
        throw new Error('Razorpay SDK failed to load. Please check your connection.');
      }

      const idem = `mem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const purchase = await membershipApi.purchase({
        idempotency_key: idem,
      });

      const rzp = new window.Razorpay({
        key: purchase.key_id,
        amount: purchase.amount_paise,
        currency: purchase.currency || 'INR',
        name: 'BIGCHAMP Sports Commerce',
        description: purchase.display_name || displayName,
        order_id: purchase.provider_order_id,
        prefill: {
          name: user?.full_name || user?.name || '',
          email: user?.email || '',
          contact: user?.mobile || '',
        },
        theme: { color: '#1a1a21' },
        modal: {
          ondismiss: async () => {
            try {
              await membershipApi.cancel(purchase.purchase_id, 'Customer dismissed modal');
            } catch {}
            setPaying(false);
          },
        },
        handler: async (res) => {
          const isFirstPurchase = !isActive && (status?.total_periods_count || 0) === 0;
          try {
            await membershipApi.verify({
              purchase_id: purchase.purchase_id,
              razorpay_order_id: res.razorpay_order_id,
              razorpay_payment_id: res.razorpay_payment_id,
              razorpay_signature: res.razorpay_signature,
            });
            setSuccessMsg('Membership activated! Your Digital Membership Card is now live.');
            setPaying(false);
            await loadData();
            if (onMembershipActivated) onMembershipActivated();
            if (isFirstPurchase) {
              setShowFlashModal(true);
            }
          } catch (vErr) {
            setError(vErr.message || 'Membership verification failed.');
            setPaying(false);
          }
        },
      });
      rzp.open();
    } catch (err) {
      setError(err.message || 'Could not initiate membership payment.');
      setPaying(false);
    }
  };

  const todayMax = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-[80vh] bg-white">
      <section className="bg-gradient-to-br from-[#f6f8fb] via-white to-[#eef4f2] border-b border-gray-100 py-7 lg:py-10">
        <div className="max-w-[1140px] mx-auto px-6">
          <button
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[#1a1a21] mb-3 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Overview
          </button>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Bigchamp Official Membership
          </span>
          <h1 className="font-display text-3xl lg:text-4xl font-semibold text-[#1a1a21]">
            {displayName}
          </h1>
          <p className="text-sm text-gray-600 mt-1.5 max-w-2xl">
            {settings?.description ||
              'Your official BIGCHAMP athletic credential. Present for store privileges, partner clinics, and Stay & Medical access.'}
          </p>
        </div>
      </section>

      <section className="max-w-[1140px] mx-auto px-6 py-10">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-gray-500 text-sm gap-2">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading Digital Membership Card...
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left: Official Digital Membership Card Preview */}
            <div className="lg:col-span-6 lg:sticky lg:top-24">
              <div
                className={`rounded-3xl p-6 sm:p-7 shadow-2xl relative overflow-hidden text-white transition-all ${
                  isActive
                    ? 'bg-gradient-to-br from-[#18384e] via-[#0f2433] to-[#1a1a21] border border-emerald-500/30'
                    : 'bg-gradient-to-br from-[#1a1a21] via-[#23232e] to-[#0f172a] border border-white/10'
                }`}
              >
                <div className="absolute -top-20 -right-20 w-52 h-52 bg-emerald-400/15 rounded-full blur-3xl pointer-events-none" />

                {/* Card Top: Brand Lockup + Status */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-8 relative z-10">
                  <div className="flex flex-col gap-1">
                    <img
                      src="/images/bigchamp-wordmark.png"
                      alt="Bigchamp"
                      className="h-8 w-auto object-contain object-left brightness-0 invert"
                    />
                    <span className="font-mono uppercase tracking-[0.22em] text-[9px] text-emerald-300">
                      Digital Athlete Pass
                    </span>
                  </div>

                  <div
                    className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                      isActive
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                    }`}
                  >
                    {isActive ? (
                      <>
                        <Shield className="w-3.5 h-3.5" /> Verified Member
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="w-3.5 h-3.5" /> Inactive
                      </>
                    )}
                  </div>
                </div>

                {/* Card Middle: Live Photo + Holder Info + Individual Card QR */}
                <div className="flex items-center justify-between gap-3 mb-8 relative z-10">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-white/10 border border-white/20 shrink-0 flex items-center justify-center">
                      {livePhoto ? (
                        <img src={livePhoto} alt="Member" className="w-full h-full object-cover" />
                      ) : (
                        <UserIcon className="w-8 h-8 text-white/40" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-white/50 uppercase tracking-widest font-bold">
                        Cardholder
                      </p>
                      <h3 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                        {user?.full_name || user?.name || 'Guest Athlete'}
                      </h3>
                      <p className="text-xs font-mono text-emerald-300 mt-0.5 truncate">{cardNumber}</p>
                      {dob && (
                        <p className="text-[11px] text-white/70 mt-1">
                          DOB: {new Date(dob).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </p>
                      )}
                    </div>
                  </div>

                  {isActive && (
                    <div
                      title={`Scan QR • ${cardNumber}`}
                      className="bg-white p-1.5 rounded-xl shadow-lg shrink-0 flex flex-col items-center"
                    >
                      <QRCodeSVG
                        value={status?.qr_payload || cardNumber}
                        size={64}
                        level="M"
                        bgColor="#ffffff"
                        fgColor="#0f172a"
                      />
                      <span className="text-[8px] font-mono font-bold text-slate-700 mt-0.5 tracking-tight">
                        SCAN ID
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Bottom: Validity */}
                <div className="flex justify-between items-end pt-4 border-t border-white/10 relative z-10">
                  <div>
                    <p className="text-[10px] text-white/50 uppercase tracking-widest font-bold">
                      Ecosystem Access
                    </p>
                    <p className="text-xs font-medium text-white/80 mt-0.5">
                      Store • Stay &amp; Medical • Events
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-white/50 uppercase tracking-widest font-bold">
                      Valid Till
                    </p>
                    <p className="text-xs font-semibold text-white mt-0.5">{formattedExpiry}</p>
                    {status?.remaining_days > 0 && (
                      <p className="text-[10px] text-emerald-300 font-medium mt-0.5">
                        {status.remaining_days} days left
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-[#f5f5f7] p-4 flex items-center gap-3 text-xs text-gray-600">
                <QrCode className="w-5 h-5 text-[#1a1a21] shrink-0" />
                <span>
                  After activating your membership, complete your Live Photo &amp; Profile on the Aapki Bari Portal for verified check-in at Bigchamp hubs.
                </span>
              </div>
            </div>

            {/* Right: Benefits & Activation */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-4xl font-bold text-[#1a1a21]">
                    ₹{priceInr}
                  </span>
                  <span className="text-sm text-gray-500">
                    / {validityDays} days • One-time pass
                  </span>
                </div>
                <p className="text-xs text-emerald-700 font-semibold mt-1">
                  Instant digital activation via Razorpay
                </p>
              </div>

              <ul className="space-y-2.5">
                {benefits.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              {error && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                  {error}
                </div>
              )}

              {successMsg && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
                  {successMsg}
                </div>
              )}

              <button
                onClick={handleActivate}
                disabled={paying}
                className="w-full py-3.5 px-6 rounded-full bg-[#1a1a21] hover:bg-black text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition disabled:opacity-60"
              >
                {paying ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CreditCard className="w-4 h-4" />
                )}
                {!user
                  ? 'Sign In to Activate Membership'
                  : isActive
                  ? `Renew Membership • ₹${priceInr}`
                  : `Activate Digital Membership • ₹${priceInr}`}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* First-Time Membership Activation Flash Modal */}
      {showFlashModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="relative w-full max-w-md rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-300 my-auto">
            {/* Top Tricolor / Emerald Celebration Strip */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#FF9933] via-emerald-500 to-[#138808]" />

            <button
              type="button"
              onClick={() => setShowFlashModal(false)}
              aria-label="Close"
              className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-6 sm:p-7 text-center space-y-5">
              <div className="relative mx-auto w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                <span className="absolute inset-0 rounded-2xl bg-emerald-400/25 animate-ping" />
                <Sparkles className="w-8 h-8 text-emerald-600 relative z-10" />
              </div>

              <div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full mb-2">
                  Membership Activated
                </span>
                <h2 className="font-display text-2xl font-bold text-[#1a1a21]">
                  Welcome to Bigchamp!
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Your Digital Athlete Pass &amp; personal QR ID are now live.
                </p>
              </div>

              {/* Card Number + Individual QR Preview */}
              <div className="rounded-2xl bg-[#0f172a] text-white p-4 flex items-center justify-between gap-3 text-left">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-widest text-white/50 font-bold">
                    Your Card Number
                  </p>
                  <p className="font-mono text-sm font-bold text-emerald-300 mt-0.5 truncate">
                    {cardNumber}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(cardNumber);
                      setCopiedCard(true);
                      setTimeout(() => setCopiedCard(false), 1800);
                    }}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-white/80 hover:text-white cursor-pointer"
                  >
                    {copiedCard ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> Copy Card No.
                      </>
                    )}
                  </button>
                </div>

                <div className="bg-white p-1.5 rounded-xl shrink-0">
                  <QRCodeSVG
                    value={status?.qr_payload || cardNumber}
                    size={64}
                    level="M"
                    bgColor="#ffffff"
                    fgColor="#0f172a"
                  />
                </div>
              </div>

              {/* Aapki Bari Portal Callout */}
              <div className="rounded-2xl bg-gradient-to-br from-orange-50 via-white to-emerald-50 border border-slate-200 p-4 text-left space-y-2">
                <p className="text-xs font-bold text-[#0A1F44]">
                  Next Step: Go to Aapki Bari Portal
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Sign in with your Card Number on <strong>Aapki Bari Portal</strong> to complete your aspirant profile, upload your Live Photo, and unlock scholarships &amp; support.
                </p>
              </div>

              <div className="flex flex-col gap-2.5 pt-1">
                <a
                  href={
                    typeof window !== 'undefined' && window.location.hostname === 'localhost'
                      ? 'http://localhost:4003'
                      : 'https://aapkibari.com'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-5 rounded-full bg-[#0A1F44] hover:bg-black text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-md transition"
                >
                  <span>Go to Aapki Bari Portal</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => setShowFlashModal(false)}
                  className="w-full py-2.5 rounded-full text-xs font-semibold text-slate-500 hover:text-[#1a1a21] cursor-pointer"
                >
                  Stay on Membership Card
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
