import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Cookie,
  Trophy,
  Ticket,
  Users,
  ShieldCheck,
  Loader2,
  CreditCard,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { cookeyApi, paymentApi } from '../services/apiClient';

export default function CookieDrawPage({ user, onOpenAuth, onNavigate }) {
  const [context, setContext] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [ctx, myTix] = await Promise.all([
        cookeyApi.getActive().catch(() => null),
        user ? cookeyApi.getMyTickets().catch(() => []) : Promise.resolve([]),
      ]);
      setContext(ctx);
      setTickets(Array.isArray(myTix) ? myTix : myTix?.tickets || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    paymentApi.loadRazorpayScript();
    loadData();
  }, [user]);

  const round = context?.round || null;
  const isLive = Boolean(context?.is_live && round?.is_live);
  const hasMembership = Boolean(
    context?.has_membership || user?.has_membership || user?.membership_status === 'ACTIVE'
  );
  const hasPurchased = Boolean(context?.has_purchased);
  const userTicket = context?.user_ticket || null;

  const handleBuyToken = async () => {
    if (!user) {
      onOpenAuth();
      return;
    }
    if (!hasMembership) {
      onNavigate('/membership');
      return;
    }
    if (!round?.id) return;

    setBuying(true);
    setError('');
    setSuccessMsg('');
    try {
      const ready = await paymentApi.loadRazorpayScript();
      if (!ready || !window.Razorpay) {
        throw new Error('Razorpay Checkout SDK failed to load.');
      }

      const initRes = await cookeyApi.initiate(round.id);
      if (!initRes?.provider_order_id || !initRes?.key_id) {
        throw new Error('Incomplete payment initialization from server.');
      }

      if (initRes.provider_order_id.startsWith('order_mock_')) {
        await cookeyApi.verifyPayment({
          round_id: round.id,
          order_id: initRes.order_id,
          provider_order_id: initRes.provider_order_id,
          provider_payment_id: `pay_mock_${Date.now()}`,
          provider_signature: 'signature_mock_valid',
        });
        setSuccessMsg('Cookie Draw token confirmed! Good luck!');
        setBuying(false);
        await loadData();
        return;
      }

      const rzp = new window.Razorpay({
        key: initRes.key_id,
        amount: initRes.amount_paise,
        currency: initRes.currency || 'INR',
        name: 'BIGCHAMP Sports Commerce',
        description: `Cookie Draw Token — ${initRes.round_title || round.title}`,
        order_id: initRes.provider_order_id,
        prefill: {
          name: initRes.prefill?.name || user?.full_name || user?.name || '',
          email: initRes.prefill?.email || user?.email || '',
          contact: initRes.prefill?.contact || user?.mobile || '',
        },
        theme: { color: '#d97706' },
        modal: {
          ondismiss: () => setBuying(false),
        },
        handler: async (res) => {
          try {
            await cookeyApi.verifyPayment({
              round_id: round.id,
              order_id: initRes.order_id,
              provider_order_id: res.razorpay_order_id,
              provider_payment_id: res.razorpay_payment_id,
              provider_signature: res.razorpay_signature,
            });
            setSuccessMsg('Cookie Draw token confirmed! Your lucky number is minted.');
            setBuying(false);
            await loadData();
          } catch (vErr) {
            setError(vErr.message || 'Payment verification failed.');
            setBuying(false);
          }
        },
      });
      rzp.open();
    } catch (err) {
      setError(err.message || 'Could not initiate Cookie Draw payment.');
      setBuying(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-white">
      <section className="bg-gradient-to-br from-[#18181f] via-[#1a1612] to-[#0b0b0f] text-white py-10 lg:py-14">
        <div className="max-w-[1200px] mx-auto px-6">
          <button
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-white mb-3 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Overview
          </button>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] bg-amber-500/20 text-amber-300 px-3 py-1 rounded-full mb-2.5">
            <Cookie className="w-3.5 h-3.5" /> Member-Exclusive Lucky Draw
          </span>
          <h1 className="font-display text-3xl lg:text-5xl font-semibold">
            Bigchamp Cookie Draw
          </h1>
          <p className="text-sm sm:text-base text-gray-300 mt-2 max-w-2xl">
            1 token per active Bigchamp Member account. Transparent draws with prizes credited directly to winners&apos; wallets.
          </p>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-6 py-10 space-y-10">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-gray-500 text-sm gap-2">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading Cookie Draw...
          </div>
        ) : !round ? (
          <div className="rounded-3xl border border-dashed border-gray-200 bg-[#fafafa] p-14 text-center">
            <Cookie className="w-10 h-10 text-amber-400 mx-auto mb-3" />
            <h3 className="font-display text-xl font-semibold text-[#1a1a21]">
              No Active Cookie Draw Round Right Now
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              When Admin launches a Cookie Draw round, it will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Active Round Card */}
            <div className="lg:col-span-7 rounded-3xl border border-gray-200 bg-[#fafafa] p-7 space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Round #{round.round_number}
                </span>
                <span
                  className={`text-[11px] font-bold uppercase px-3 py-1 rounded-full ${
                    isLive
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  {isLive ? '● LIVE NOW' : round.status}
                </span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1a1a21]">
                {round.title}
              </h2>
              {round.description && (
                <p className="text-sm text-gray-600 leading-relaxed">{round.description}</p>
              )}

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="rounded-2xl bg-white border border-gray-100 p-4">
                  <p className="text-[11px] font-semibold text-gray-400 uppercase">Token Price</p>
                  <p className="font-display text-2xl font-bold text-[#1a1a21] mt-1">
                    ₹{round.price_rupees}
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-gray-100 p-4">
                  <p className="text-[11px] font-semibold text-gray-400 uppercase flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> Participants
                  </p>
                  <p className="font-display text-2xl font-bold text-[#1a1a21] mt-1">
                    {round.total_participants || 0}
                  </p>
                </div>
              </div>

              {round.terms && (
                <div className="rounded-2xl bg-white border border-gray-100 p-4">
                  <p className="text-xs font-bold text-[#1a1a21] mb-1.5">Rules &amp; Terms</p>
                  <p className="text-xs text-gray-500 whitespace-pre-line leading-relaxed">
                    {round.terms}
                  </p>
                </div>
              )}
            </div>

            {/* Right: Participate / Token Status */}
            <div className="lg:col-span-5 rounded-3xl border border-gray-200 bg-white p-7 space-y-5 shadow-sm">
              <h3 className="font-display text-xl font-bold text-[#1a1a21] flex items-center gap-2">
                <Ticket className="w-5 h-5 text-amber-600" /> Your Entry Status
              </h3>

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

              {hasPurchased && userTicket ? (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                  <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">
                    You&apos;re Entered!
                  </p>
                  <p className="font-mono text-2xl font-extrabold text-[#1a1a21]">
                    {userTicket.token_number}
                  </p>
                  <p className="text-[11px] text-emerald-700">
                    1 token per account limit reached for Round #{round.round_number}.
                  </p>
                </div>
              ) : !user ? (
                <div className="space-y-3">
                  <p className="text-xs text-gray-500">
                    Sign in with your Bigchamp account to participate in this Cookie Draw round.
                  </p>
                  <button
                    onClick={onOpenAuth}
                    className="w-full py-3.5 rounded-full bg-[#1a1a21] hover:bg-black text-white text-sm font-semibold transition"
                  >
                    Sign In to Participate
                  </button>
                </div>
              ) : !hasMembership ? (
                <div className="space-y-3">
                  <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Active <strong>Bigchamp Digital Membership</strong> is required to buy a Cookie Draw token.
                    </span>
                  </div>
                  <button
                    onClick={() => onNavigate('/membership')}
                    className="w-full py-3.5 rounded-full bg-[#1a1a21] hover:bg-black text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition"
                  >
                    <Sparkles className="w-4 h-4" /> Activate Membership First
                  </button>
                </div>
              ) : !isLive ? (
                <div className="rounded-2xl bg-gray-100 p-4 text-xs text-gray-600 text-center">
                  This Cookie Draw round is currently <strong>{round.status}</strong>.
                </div>
              ) : (
                <button
                  onClick={handleBuyToken}
                  disabled={buying}
                  className="w-full py-3.5 rounded-full bg-[#1a1a21] hover:bg-black text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition disabled:opacity-60"
                >
                  {buying ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CreditCard className="w-4 h-4" />
                  )}
                  Buy Cookie Draw Token • ₹{round.price_rupees}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Winners Board */}
        {round?.winners?.length > 0 && (
          <div className="rounded-3xl border border-amber-200 bg-amber-50/50 p-7">
            <h3 className="font-display text-2xl font-bold text-[#1a1a21] flex items-center gap-2 mb-5">
              <Trophy className="w-6 h-6 text-amber-600" /> Round #{round.round_number} Winners
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {round.winners.map((w, idx) => (
                <div key={idx} className="rounded-2xl bg-white border border-amber-200 p-4 flex items-center justify-between">
                  <div>
                    <p className="font-display text-sm font-bold text-[#1a1a21]">
                      {w.user_name || 'Champion Athlete'}
                    </p>
                    <p className="text-xs font-mono text-gray-500 mt-0.5">{w.token_number}</p>
                  </div>
                  <span className="text-sm font-bold text-emerald-700">
                    ₹{Number(w.prize_rupees || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My Past Tickets */}
        {user && tickets.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-display text-2xl font-semibold text-[#1a1a21]">
              My Cookie Draw Tickets
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {tickets.map((t) => (
                <div key={t.id || t.token_number} className="rounded-2xl border border-gray-200 p-5 bg-white">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-base font-bold text-[#1a1a21]">
                      {t.token_number}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {t.status || 'CONFIRMED'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {t.round_title || `Round #${t.round_number || ''}`} • ₹{t.price_rupees ?? 100}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
