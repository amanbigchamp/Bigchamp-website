import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Gift,
  Clock,
  CheckCircle2,
  AlertCircle,
  Crown,
  Wallet,
  ArrowRight,
  ShieldAlert,
  History,
  Copy,
  Check,
  RefreshCw,
  Loader2,
  Lock,
  Sparkles,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from 'lucide-react';
import { PageHeader } from '../../components/shared/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import claimService from '../../services/claimService';
import { useWalletStore } from '../../store/walletStore';
import { useAuthStore } from '../../store/authStore';
import { useClaimStore } from '../../store/claimStore';
import toast from 'react-hot-toast';

export default function ClaimRewardsPage() {
  const { user } = useAuthStore();
  const { balanceRupees, fetchWallet } = useWalletStore();
  const { fetchCampaignsAndEligibility } = useClaimStore();

  const [campaigns, setCampaigns] = useState([]);
  const [history, setHistory] = useState([]);
  const [historyTotal, setHistoryTotal] = useState(0);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [loading, setLoading] = useState(true);

  // Claim processing & Confirmation modal
  const [confirmModalCampaign, setConfirmModalCampaign] = useState(null);
  const [claiming, setClaiming] = useState(false);
  const [claimSuccess, setClaimSuccess] = useState(null);
  const [copiedRef, setCopiedRef] = useState(null);
  const [countdowns, setCountdowns] = useState({});

  const historyLimit = 10;

  const loadData = async () => {
    setLoading(true);
    try {
      const [campsRes, histRes] = await Promise.all([
        claimService.getCampaigns().catch(() => []),
        claimService.getClaimHistory({ skip: 0, limit: historyLimit }).catch(() => ({ items: [], total: 0 })),
      ]);

      const campList = Array.isArray(campsRes) ? campsRes : campsRes?.items || [];
      setCampaigns(campList);

      // Initialize countdowns
      const initialCountdowns = {};
      campList.forEach((c) => {
        const id = c.campaign_id || 'default';
        initialCountdowns[id] = c.cooldown_remaining_seconds || 0;
      });
      setCountdowns(initialCountdowns);

      setHistory(histRes?.items || []);
      setHistoryTotal(histRes?.total || 0);

      // Sync wallet store
      await fetchWallet();
    } catch (err) {
      console.error('Failed to load Claim Center data:', err);
      toast.error('Unable to load claim programs. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadHistoryPage = async (page) => {
    setHistoryLoading(true);
    try {
      const skip = (page - 1) * historyLimit;
      const res = await claimService.getClaimHistory({ skip, limit: historyLimit });
      setHistory(res?.items || []);
      setHistoryTotal(res?.total || 0);
      setHistoryPage(page);
    } catch (err) {
      console.error('Failed to fetch claim history page:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Live countdown timer for cooldown displays
  useEffect(() => {
    const hasActiveCountdowns = Object.values(countdowns).some((v) => v > 0);
    if (!hasActiveCountdowns) return;

    const timer = setInterval(() => {
      setCountdowns((prev) => {
        const updated = { ...prev };
        let anyExpired = false;
        Object.keys(updated).forEach((id) => {
          if (updated[id] > 0) {
            updated[id] -= 1;
            if (updated[id] <= 0) {
              anyExpired = true;
            }
          }
        });
        if (anyExpired) {
          loadData();
        }
        return updated;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [countdowns]);

  const formatCountdown = (totalSeconds) => {
    if (totalSeconds <= 0) return 'Available Now';
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    }
    return `${hours}h ${minutes}m ${seconds}s`;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  const handleOpenClaimConfirm = (campaign) => {
    if (!campaign.is_eligible) return;
    setConfirmModalCampaign(campaign);
  };

  const handleExecuteConfirmedClaim = async () => {
    if (!confirmModalCampaign) return;
    setClaiming(true);
    try {
      const idempotencyKey = `claim_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      const res = await claimService.executeClaim({
        campaign_id: confirmModalCampaign.campaign_id,
        idempotency_key: idempotencyKey,
      });

      setClaimSuccess(res);
      setConfirmModalCampaign(null);
      toast.success(`🎉 ₹${res.claim_amount_rupees.toFixed(2)} successfully credited to your Bigchamp Wallet!`, {
        duration: 4000,
      });

      // Synchronize authoritative state
      await fetchWallet();
      await fetchCampaignsAndEligibility();
      await loadData();
    } catch (err) {
      const msg = err.response?.data?.detail || 'Claim failed. Please verify your membership and try again.';
      toast.error(msg);
    } finally {
      setClaiming(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedRef(text);
    setTimeout(() => setCopiedRef(null), 2000);
  };

  const isMember = user?.has_membership === true;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#18384e] font-display">
              Claim Center
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-[11px] font-bold uppercase tracking-wider">
              <Gift className="w-3 h-3 text-amber-400" />
              <span>Wallet Rewards</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            View your available rewards and claim eligible amounts directly into your BIGCHAMP wallet.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/wallet"
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 transition-all font-mono text-xs font-bold"
            title="Current Wallet Balance"
          >
            <Wallet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Wallet: ₹{balanceRupees}</span>
          </Link>
          <Button
            variant="secondary"
            size="sm"
            onClick={loadData}
            isLoading={loading}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmModalCampaign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl text-[#18384e]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30 shrink-0">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#18384e] font-display">
                  Confirm Reward Claim
                </h3>
                <p className="text-xs text-slate-500">
                  {confirmModalCampaign.campaign_name || 'Membership Reward Program'}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Claim Amount:</span>
                <span className="font-mono font-bold text-emerald-400 text-sm">
                  ₹{confirmModalCampaign.claim_amount_rupees?.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Current Wallet Balance:</span>
                <span className="font-mono text-slate-600">₹{balanceRupees}</span>
              </div>
              <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-200">
                <span className="text-slate-600 font-medium">New Wallet Balance:</span>
                <span className="font-mono font-bold text-emerald-300">
                  ₹{(parseFloat(balanceRupees || '0') + (confirmModalCampaign.claim_amount_rupees || 0)).toFixed(2)}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Claimed funds will be credited instantly to your authoritative Bigchamp digital wallet. Wallet balance can be used for purchasing match equipment, apparel, and footwear from the store.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setConfirmModalCampaign(null)}
                disabled={claiming}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleExecuteConfirmedClaim}
                isLoading={claiming}
                leftIcon={<Gift className="w-4 h-4" />}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
              >
                Confirm &amp; Claim ₹{confirmModalCampaign.claim_amount_rupees?.toFixed(2)}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Campaign Area */}
      {loading ? (
        <div className="min-h-[35vh] flex items-center justify-center p-8 bg-slate-50 rounded-2xl border border-slate-200">
          <div className="text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-amber-400 mx-auto" />
            <p className="text-xs text-slate-500">Loading published claim campaigns &amp; server eligibility...</p>
          </div>
        </div>
      ) : campaigns.length === 0 ? (
        <Card padding="lg" className="text-center space-y-3 bg-white">
          <div className="w-12 h-12 rounded-xl bg-white/5 text-slate-500 flex items-center justify-center mx-auto">
            <Gift className="w-6 h-6 text-slate-500" />
          </div>
          <h3 className="text-base font-bold text-[#18384e]">No Claim Programs Currently Available</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            There are currently no active promotional or membership claim programs published by the administrator. Check back soon for new season rewards!
          </p>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Inactive / Paused Global Banner */}
          {campaigns.some((c) => c.campaign_enabled === false || c.reason_code === 'INELIGIBLE_DISABLED') && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-amber-200">
              <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="font-bold text-sm text-[#18384e]">Periodic Reward Program Currently Paused</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  The periodic rewards claim program is currently turned off or under scheduled review by administrators. No new claims can be processed at this time. Your membership status and existing wallet balance remain 100% active and safe.
                </p>
              </div>
            </div>
          )}

          {/* Section: Published Claim Campaigns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {campaigns.map((camp) => {
              const campId = camp.campaign_id || 'default';
              const cd = countdowns[campId] ?? camp.cooldown_remaining_seconds ?? 0;
              const isEligible = camp.is_eligible;
              const isCooldown = camp.reason_code === 'INELIGIBLE_COOLDOWN';
              const isFreeUser = camp.reason_code === 'INELIGIBLE_FREE_ACCOUNT';
              const isExpired = camp.reason_code === 'INELIGIBLE_MEMBERSHIP_EXPIRED';
              const isProgramPaused = camp.campaign_enabled === false || camp.reason_code === 'INELIGIBLE_DISABLED';
              const isDisabled = ['INELIGIBLE_CAMPAIGN_BUDGET', 'INELIGIBLE_USER_LIMIT'].includes(camp.reason_code) || isProgramPaused;

              return (
                <div
                  key={campId}
                  className={`rounded-2xl border p-5 sm:p-6 transition-all relative flex flex-col justify-between space-y-5 ${isEligible
                    ? 'bg-gradient-to-br from-emerald-950/40 via-slate-900 to-slate-950 border-emerald-500/40 shadow-lg shadow-emerald-950/20'
                    : isProgramPaused
                      ? 'bg-white border-rose-500/20 opacity-90'
                      : isCooldown
                        ? 'bg-white border-cyan-500/20'
                        : isFreeUser
                          ? 'bg-white border-amber-500/20'
                          : isExpired
                            ? 'bg-white border-rose-500/20'
                            : 'bg-white border-slate-200'
                    }`}
                >
                  {/* Top Status & Name */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold">
                        Frequency: Every {camp.interval_value} {camp.interval_unit?.toLowerCase()}
                      </span>
                      {isEligible ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          <span>Eligible to Claim</span>
                        </span>
                      ) : isProgramPaused ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[10px] font-bold uppercase tracking-wider">
                          <AlertCircle className="w-3 h-3 text-rose-400" />
                          <span>Program Paused</span>
                        </span>
                      ) : isCooldown ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-wider">
                          <Clock className="w-3 h-3 text-cyan-400 animate-pulse" />
                          <span>Locked: {formatCountdown(cd)}</span>
                        </span>
                      ) : isFreeUser ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-bold uppercase tracking-wider">
                          <Lock className="w-3 h-3 text-amber-400" />
                          <span>Member Only</span>
                        </span>
                      ) : isExpired ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[10px] font-bold uppercase tracking-wider">
                          <AlertCircle className="w-3 h-3 text-rose-400" />
                          <span>Pass Expired</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-700/30 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                          <span>Unavailable</span>
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-[#18384e] font-display">
                        {camp.campaign_name || 'Membership Reward Program'}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {camp.campaign_description || 'Active member periodic cash rewards deposited into Bigchamp Wallet.'}
                      </p>
                    </div>

                    {/* Big Amount Card Display */}
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                          Claim Amount
                        </span>
                        <div className="text-2xl sm:text-3xl font-black text-[#18384e] font-mono mt-0.5">
                          ₹{camp.claim_amount_rupees?.toFixed(2)}
                        </div>
                      </div>
                      <div className="text-right text-[11px] text-slate-500 space-y-0.5">
                        <div>
                          Interval:{' '}
                          <span className="text-slate-700 font-medium">
                            {camp.interval_value} {camp.interval_unit}
                          </span>
                        </div>
                        {camp.last_successful_claim_at && (
                          <div>
                            Last Claimed:{' '}
                            <span className="text-slate-600 font-medium">
                              {formatDate(camp.last_successful_claim_at)}
                            </span>
                          </div>
                        )}
                        {camp.next_eligible_at && !isEligible && (
                          <div className="text-cyan-300">
                            Unlocks: {formatDate(camp.next_eligible_at)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action Button & Explanatory State */}
                  <div className="space-y-3 pt-2">
                    {isEligible ? (
                      <Button
                        variant="primary"
                        size="md"
                        onClick={() => handleOpenClaimConfirm(camp)}
                        leftIcon={<Gift className="w-4 h-4 text-slate-950" />}
                        className="w-full bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold shadow-md shadow-emerald-500/20"
                      >
                        CLAIM ₹{camp.claim_amount_rupees?.toFixed(2)} NOW
                      </Button>
                    ) : isCooldown ? (
                      <div className="space-y-2">
                        <Button
                          variant="secondary"
                          size="md"
                          disabled
                          className="w-full opacity-60 cursor-not-allowed"
                        >
                          Claim Locked ({formatCountdown(cd)})
                        </Button>
                        <p className="text-[11px] text-slate-500 text-center">
                          Next unlock available on <strong>{formatDate(camp.next_eligible_at)}</strong>
                        </p>
                      </div>
                    ) : isFreeUser ? (
                      <div className="space-y-2">
                        <Link
                          to="/membership"
                          className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md shadow-amber-500/20"
                        >
                          <Crown className="w-4 h-4" />
                          <span>Get VIP Pass to Unlock Claims</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        <p className="text-[11px] text-slate-500 text-center">
                          Periodic rewards are exclusive to verified VIP passholders.
                        </p>
                      </div>
                    ) : isExpired ? (
                      <div className="space-y-2">
                        <Link
                          to="/membership"
                          className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-[#18384e] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
                        >
                          <RefreshCw className="w-4 h-4" />
                          <span>Renew Membership Pass</span>
                        </Link>
                        <p className="text-[11px] text-rose-300 text-center">
                          Your membership expired. Renew to resume periodic claims.
                        </p>
                      </div>
                    ) : isProgramPaused ? (
                      <div className="space-y-2">
                        <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-500/20 text-center space-y-1">
                          <p className="text-xs font-semibold text-rose-300">
                            Periodic Rewards Currently Paused
                          </p>
                          <p className="text-[11px] text-slate-500">
                            The administration has temporarily turned off periodic wallet claims. Please check back later.
                          </p>
                        </div>
                        <Button
                          variant="secondary"
                          size="md"
                          disabled
                          className="w-full opacity-50 cursor-not-allowed bg-white/5 text-slate-500"
                        >
                          Program Inactive (Paused)
                        </Button>
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500 text-center">
                        {camp.reason_message || 'This claim campaign is currently not accessible.'}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Terms & Rules Strip */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 text-xs text-slate-500 space-y-2">
            <div className="flex items-center gap-2 text-white font-semibold text-xs">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <span>Program Rules &amp; Wallet Spending Conditions</span>
            </div>
            <p className="leading-relaxed text-[11px] text-slate-500 whitespace-pre-line">
              1. Must hold an active Bigchamp Membership Card during claim execution.
              {'\n'}2. Claimed reward amounts are credited directly and authoritatively to your Bigchamp Wallet.
              {'\n'}3. Wallet funds can be used across all match equipment, apparel, shoes, and sports items in the store.
              {'\n'}4. Rewards are strictly non-transferable, non-withdrawable, and cannot be redeemed for cash or membership purchases.
            </p>
          </div>
        </div>
      )}

      {/* Claim History Audit Table */}
      <Card padding="none" className="overflow-hidden bg-white border border-slate-200">
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-[#18384e] font-display">
              My Claim History ({historyTotal})
            </h2>
          </div>
          <span className="text-[11px] text-slate-500 font-mono">
            Immutable Audit Trail
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-medium uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Claim Ref</th>
                <th className="py-3 px-4">Program / Campaign</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Claimed Date</th>
                <th className="py-3 px-4">Wallet Txn Ref</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-600">
              {historyLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-slate-500" />
                    Loading claim records...
                  </td>
                </tr>
              ) : history.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No reward claims executed yet. Once you claim, transactions will appear here.
                  </td>
                </tr>
              ) : (
                history.map((item) => (
                  <tr key={item.id || item.claim_reference} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-[#18384e]">
                      <div className="flex items-center gap-1.5">
                        <span>{item.claim_reference}</span>
                        <button
                          onClick={() => handleCopy(item.claim_reference)}
                          className="text-slate-500 hover:text-[#18384e] transition-colors"
                          title="Copy Reference"
                        >
                          {copiedRef === item.claim_reference ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-700">
                      {item.campaign_name || 'Membership Reward'}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                      ₹{item.claim_amount_rupees?.toFixed(2) || (item.claim_amount_paise / 100).toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {formatDate(item.claimed_at || item.created_at)}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                      {item.wallet_transaction_id || '—'}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${item.claim_status === 'SUCCESS'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                          }`}
                      >
                        {item.claim_status === 'SUCCESS' ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <AlertCircle className="w-3 h-3 text-rose-400" />
                        )}
                        <span>{item.claim_status}</span>
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* History Pagination */}
        {historyTotal > historyLimit && (
          <div className="p-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing {history.length} of {historyTotal} claims
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="secondary"
                size="xs"
                disabled={historyPage <= 1}
                onClick={() => loadHistoryPage(historyPage - 1)}
              >
                Previous
              </Button>
              <span className="px-2 text-slate-600 font-medium">Page {historyPage}</span>
              <Button
                variant="secondary"
                size="xs"
                disabled={historyPage * historyLimit >= historyTotal}
                onClick={() => loadHistoryPage(historyPage + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
