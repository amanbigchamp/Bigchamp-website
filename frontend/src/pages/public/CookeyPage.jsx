import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Cookie,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Trophy,
  ArrowRight,
  Ticket,
  Clock,
  Coins,
  RefreshCw,
  Wallet,
  Users,
  Award,
  Check,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';
import { useCookeyStore } from '../../store/cookeyStore';
import cookeyService from '../../services/cookeyService';
import toast from 'react-hot-toast';

export default function CookeyPage() {
  const { isAuthenticated, user } = useAuthStore();
  const { activeRound, isLive, hasMembership, hasPurchased, userTicket, fetchActiveRound, isLoading } = useCookeyStore();

  const [purchasing, setPurchasing] = useState(false);
  const [purchaseModalOpen, setPurchaseModalOpen] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('UPI_SIMULATION');
  const [purchaseSuccess, setPurchaseSuccess] = useState(null);
  const [myTickets, setMyTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'my_tickets'

  useEffect(() => {
    fetchActiveRound();
  }, [fetchActiveRound]);

  useEffect(() => {
    if (isAuthenticated && activeTab === 'my_tickets') {
      loadMyTickets();
    }
  }, [isAuthenticated, activeTab]);

  const loadMyTickets = async () => {
    setLoadingTickets(true);
    try {
      const res = await cookeyService.getMyTickets();
      setMyTickets(res.items || []);
    } catch (err) {
      console.error('Failed to load my tickets:', err);
    } finally {
      setLoadingTickets(false);
    }
  };

  const handleExecutePurchase = async () => {
    if (!activeRound?.id) return;
    setPurchasing(true);
    try {
      await cookeyService.openRazorpayCheckout({
        round: activeRound,
        user,
        onSuccess: async (verifiedResult) => {
          setPurchaseSuccess(verifiedResult);
          setPurchaseModalOpen(false);
          toast.success('Payment verified! Cookey token entered into the lucky draw.');
          await fetchActiveRound();
          if (activeTab === 'my_tickets') {
            loadMyTickets();
          }
        },
        onError: (errMsg) => {
          toast.error(errMsg || 'Payment failed');
        },
        onDismiss: () => {
          toast('Payment window closed', { icon: 'ℹ️' });
        },
      });
    } catch (err) {
      console.error('Failed to buy cookey with Razorpay:', err);
      const msg = err.response?.data?.detail || err.message || 'Purchase failed';
      toast.error(msg);
    } finally {
      setPurchasing(false);
    }
  };

  const round = activeRound;
  const priceRupees = round?.price_rupees || 100.0;
  const isMember = hasMembership || user?.has_membership;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 text-[#18384e]">
      {/* Top Breadcrumb & Live Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-black uppercase tracking-wider">
              <Cookie className="w-3.5 h-3.5 text-amber-600" />
              <span>Bigchamp VIP Event</span>
            </span>
            {round?.status === 'LIVE' ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-[11px] font-black uppercase tracking-wider animate-pulse">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>ROUND #{round.round_number} LIVE</span>
              </span>
            ) : round?.status === 'COMPLETED' ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-50 border border-purple-200 text-purple-800 text-[11px] font-bold uppercase tracking-wider">
                <Trophy className="w-3 h-3 text-purple-600" />
                <span>WINNERS ANNOUNCED</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-bold uppercase tracking-wider">
                <span>ROUND CLOSED</span>
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-[#18384e] tracking-tight font-display">
            Cookey Lucky Draw &amp; Rewards
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
            Exclusive to Bigchamp VIP Passholders. Purchase 1 Cookey per round to enter the verified lucky draw. Lucky winners receive direct cash credited to their digital wallet!
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={fetchActiveRound}
            isLoading={isLoading}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />}
            className="border-slate-200 text-[#18384e] bg-white hover:bg-slate-50"
          >
            Refresh
          </Button>
          <Link to="/card">
            <Button
              variant="brand"
              size="sm"
              leftIcon={<ShieldCheck className="w-3.5 h-3.5" />}
              className="bg-[#18384e] hover:bg-[#204965] text-white font-bold"
            >
              VIP Member Pass
            </Button>
          </Link>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-4 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('active')}
          className={`flex items-center gap-2 pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'active'
              ? 'border-amber-600 text-amber-800'
              : 'border-transparent text-slate-500 hover:text-[#18384e]'
          }`}
        >
          <Cookie className="w-4 h-4" />
          <span>Current Round</span>
        </button>
        {isAuthenticated && (
          <button
            onClick={() => setActiveTab('my_tickets')}
            className={`flex items-center gap-2 pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'my_tickets'
                ? 'border-amber-600 text-amber-800'
                : 'border-transparent text-slate-500 hover:text-[#18384e]'
            }`}
          >
            <Ticket className="w-4 h-4" />
            <span>My Purchased Tickets</span>
          </button>
        )}
      </div>

      {/* TAB 1: Current Round */}
      {activeTab === 'active' && (
        <div className="space-y-6">
          {!round ? (
            <Card padding="lg" className="bg-white border border-slate-200/90 text-center space-y-4 shadow-sm">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto border border-amber-200">
                <Cookie className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-[#18384e]">No Active Cookey Round</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  There is currently no live Cookey lucky draw round. The administration will announce and launch the next round soon!
                </p>
              </div>
            </Card>
          ) : (
            <div className="space-y-6">
              {/* Main Active Round Hero Card */}
              <div className="relative rounded-3xl overflow-hidden border border-amber-200/80 bg-white p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="absolute top-0 right-0 w-72 h-72 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>

                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 relative z-10">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      <span>Round #{round.round_number}</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-[#18384e] font-display">
                      {round.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
                      {round.description || 'Exclusive Bigchamp VIP member lucky draw token. 1 Cookey per account.'}
                    </p>
                  </div>

                  {/* Price & Participant Counter */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/60 border border-amber-200/80 shrink-0 space-y-3 text-center sm:text-right min-w-[200px]">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                        Cookey Token Price
                      </span>
                      <div className="text-3xl sm:text-4xl font-black text-amber-700 font-mono mt-0.5">
                        ₹{priceRupees.toFixed(2)}
                      </div>
                    </div>
                    <div className="pt-2 border-t border-amber-200/80 flex items-center justify-between text-xs text-slate-600">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-cyan-600" />
                        <span>Buyers</span>
                      </span>
                      <span className="font-bold text-[#18384e] font-mono">
                        {round.total_participants} athletes
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status-Based Participation Action Card */}
                <div className="pt-4 border-t border-slate-200 relative z-10">
                  {!isAuthenticated ? (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-[#18384e]">Member Sign In Required</h4>
                        <p className="text-xs text-slate-500">
                          Sign in to your athlete account to check membership status and buy Cookey.
                        </p>
                      </div>
                      <Link to="/login?redirect=/cookey">
                        <Button variant="brand" size="md" className="bg-[#18384e] hover:bg-[#204965] text-white font-bold whitespace-nowrap">
                          Sign In to Participate
                        </Button>
                      </Link>
                    </div>
                  ) : !isMember ? (
                    <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
                          <AlertCircle className="w-4 h-4 text-amber-600" />
                          <span>Bigchamp VIP Membership Required</span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
                          Cookey lucky draw tokens are strictly exclusive to active digital passholders. Activate your membership card to unlock eligibility!
                        </p>
                      </div>
                      <Link to="/membership">
                        <Button
                          variant="primary"
                          size="md"
                          rightIcon={<ArrowRight className="w-4 h-4" />}
                          className="bg-amber-600 hover:bg-amber-500 text-white font-black whitespace-nowrap shadow-sm"
                        >
                          Get VIP Card
                        </Button>
                      </Link>
                    </div>
                  ) : hasPurchased || userTicket ? (
                    /* User Already Has Ticket */
                    <div className="p-5 sm:p-6 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold uppercase tracking-wider">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Ticket Confirmed &amp; Entered</span>
                            </span>
                            <span className="text-xs text-slate-500 font-mono">1 per account limit respected</span>
                          </div>
                          <h4 className="text-base sm:text-lg font-bold text-[#18384e]">
                            You are in the draw for Round #{round.round_number}!
                          </h4>
                          <p className="text-xs text-slate-600">
                            Stay tuned. Once the administrator closes sales, winners will be chosen and prizes credited directly to digital wallets.
                          </p>
                        </div>

                        {/* Token Badge */}
                        <div className="p-4 rounded-xl bg-white border border-amber-300 text-center shrink-0 shadow-xs">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block">
                            Your Cookey Token
                          </span>
                          <span className="text-lg sm:text-xl font-mono font-black text-[#18384e] tracking-wider block mt-0.5">
                            {userTicket?.token_number || 'CKY-ENTERED'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : round.status === 'LIVE' ? (
                    /* Member can buy! */
                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-emerald-700 font-bold text-sm">✓ VIP Member Eligible</span>
                          <span className="text-xs text-slate-500">• Limit: Strictly 1 token per account</span>
                        </div>
                        <h4 className="text-base font-bold text-[#18384e]">
                          Ready to acquire your Cookey for Round #{round.round_number}?
                        </h4>
                        <p className="text-xs text-slate-500">
                          Secure your entry into the lucky draw for ₹{priceRupees.toFixed(2)}. Digital wallet funds cannot be used.
                        </p>
                      </div>

                      <Button
                        variant="primary"
                        size="lg"
                        onClick={() => setPurchaseModalOpen(true)}
                        leftIcon={<Cookie className="w-5 h-5 text-white" />}
                        className="bg-amber-600 hover:bg-amber-500 text-white font-black shadow-md whitespace-nowrap cursor-pointer"
                      >
                        Buy Cookey for ₹{priceRupees.toFixed(2)}
                      </Button>
                    </div>
                  ) : (
                    /* Round Closed or Completed */
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1">
                      <h4 className="text-sm font-bold text-[#18384e]">
                        {round.status === 'COMPLETED' ? 'Round Completed' : 'Sales Closed for this Round'}
                      </h4>
                      <p className="text-xs text-slate-500">
                        {round.status === 'COMPLETED'
                          ? 'Winners have been announced below! Check back for the next round.'
                          : 'The administrator has closed ticket purchases. Winner selection is in progress!'}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Winners Podium Section (If Completed) */}
              {round.winners && round.winners.length > 0 && (
                <div className="p-6 sm:p-8 rounded-3xl bg-white border border-amber-200 space-y-6 shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200">
                        <Trophy className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-[#18384e] font-display">
                          Official Winners — Round #{round.round_number}
                        </h3>
                        <p className="text-xs text-slate-500">
                          Prizes disbursed directly to winners' Bigchamp Digital Wallets
                        </p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                      {round.winners.length} {round.winners.length === 1 ? 'Winner' : 'Winners'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {round.winners.map((w, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3 relative overflow-hidden"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-amber-700">
                            {w.token_number}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                            #{idx + 1} Winner
                          </span>
                        </div>
                        <div>
                          <div className="text-base font-bold text-[#18384e] truncate font-display">
                            {w.user_name || 'Champion Athlete'}
                          </div>
                          {w.user_email && (
                            <div className="text-xs text-slate-500 truncate">
                              {w.user_email}
                            </div>
                          )}
                        </div>
                        <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                          <span className="text-xs text-slate-600">Wallet Prize:</span>
                          <span className="font-mono font-black text-emerald-800 text-base">
                            +₹{w.prize_rupees?.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Terms and Operational Policy */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 space-y-2 shadow-xs">
                <div className="flex items-center gap-2 text-[#18384e] font-semibold text-xs">
                  <ShieldCheck className="w-4 h-4 text-cyan-600" />
                  <span>Cookey Token &amp; Lucky Draw Rules</span>
                </div>
                <div className="text-xs text-slate-600 leading-relaxed space-y-1">
                  <p>1. Must hold an active Bigchamp VIP Membership Card during token acquisition.</p>
                  <p>2. Strictly limited to 1 Cookey token per member account per round.</p>
                  <p>3. Digital wallet funds cannot be used to buy Cookey tokens (direct online payment only).</p>
                  <p>4. All winner cash prizes are credited authoritatively to the customer's digital wallet for store product shopping.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: My Purchased Tickets */}
      {activeTab === 'my_tickets' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#18384e]">Your Cookey Purchases History</h3>
            <span className="text-xs text-slate-500">{myTickets.length} total tokens</span>
          </div>

          {loadingTickets ? (
            <div className="p-8 text-center text-slate-500">Loading your tickets...</div>
          ) : myTickets.length === 0 ? (
            <Card padding="lg" className="bg-white border border-slate-200/90 text-center space-y-2 shadow-xs">
              <Ticket className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-bold text-[#18384e]">No Tickets Purchased Yet</p>
              <p className="text-xs text-slate-500">
                You haven't participated in any Cookey draws yet. Switch to Current Round to participate!
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myTickets.map((t) => (
                <div
                  key={t.id}
                  className={`p-4 rounded-2xl border space-y-3 ${
                    t.is_winner
                      ? 'bg-amber-50/50 border-amber-300 shadow-sm'
                      : 'bg-white border-slate-200/90 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-black text-amber-700">
                      {t.token_number}
                    </span>
                    {t.is_winner ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-300">
                        WINNER (+₹{t.prize_rupees})
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                        Round #{t.round_number}
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between items-center text-xs text-slate-500">
                    <span>Purchased for ₹{t.price_rupees?.toFixed(2)}</span>
                    <span>{new Date(t.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-400 truncate">
                    Ref: {t.payment_reference}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Purchase Modal (Direct Gateway Simulation - Wallet Prohibited) */}
      {purchaseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl text-[#18384e]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200 shrink-0">
                <Cookie className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#18384e] font-display">
                  Acquire Cookey Token
                </h3>
                <p className="text-xs text-slate-500">
                  Round #{round?.round_number} — 1 ticket per account
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Token Amount:</span>
                <span className="font-mono font-black text-amber-700 text-base">
                  ₹{priceRupees.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">VIP Membership Status:</span>
                <span className="text-emerald-700 font-bold">Active &amp; Verified</span>
              </div>
              <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-200">
                <span className="text-slate-500">Quantity:</span>
                <span className="text-slate-700 font-bold">1 Token (Maximum allowed)</span>
              </div>
            </div>

            {/* Razorpay Secure Gateway Badge & Details */}
            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#18384e] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Razorpay Secure Gateway</span>
                  </span>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200 font-bold">
                    100% Encrypted
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Supports <strong>UPI (GPay, PhonePe, Paytm)</strong>, <strong>Credit &amp; Debit Cards</strong>, and <strong>NetBanking</strong>.
                </p>
                <div className="text-[10px] text-amber-800/90 pt-1 border-t border-blue-200/50">
                  ⚠️ Policy Notice: Bigchamp digital wallet balance cannot be used for Cookey purchases. Direct gateway payment required.
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPurchaseModalOpen(false)}
                disabled={purchasing}
                className="border-slate-200 text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleExecutePurchase}
                isLoading={purchasing}
                leftIcon={<Cookie className="w-4 h-4 text-white" />}
                className="bg-amber-600 hover:bg-amber-500 text-white font-black shadow-md cursor-pointer"
              >
                Pay ₹{priceRupees.toFixed(2)} with Razorpay
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
