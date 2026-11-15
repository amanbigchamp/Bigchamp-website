import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  Sparkles,
  CreditCard,
  Wallet,
  Cookie,
  ShoppingBag,
  ArrowRight,
  Shield,
  Clock,
  Building,
  Activity,
  Award,
  Gift,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { PageHeader } from '../../components/shared/PageHeader';
import { useAuthStore } from '../../store/authStore';
import { useWalletStore } from '../../store/walletStore';
import { useClaimStore } from '../../store/claimStore';

export default function OverviewPage() {
  const { user } = useAuthStore();
  const { balanceRupees, fetchWallet } = useWalletStore();
  const { hasUnclaimedReward, checkEligibilitySilently } = useClaimStore();
  const navigate = useNavigate();
  const hasMembership = user?.has_membership === true;

  React.useEffect(() => {
    fetchWallet();
    checkEligibilitySilently();
  }, [fetchWallet, checkEligibilitySilently]);

  const handleGetCardClick = () => {
    navigate('/membership');
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 rounded-2xl bg-slate-900/80 border border-white/10 shadow-lg backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-2xl">👋</span>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Hi, {user?.full_name || 'Champion'}
            </h1>
          </div>
          <p className="text-sm text-slate-400">
            Welcome to your Bigchamp account hub. Track your sports orders and privileges.
          </p>
        </div>

        <div>
          {hasMembership ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold shadow-xs">
              <span>💎</span> Active Member
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-slate-300 border border-white/10 text-xs font-semibold">
              Free Account
            </span>
          )}
        </div>
      </div>

      {/* NON-MEMBER FREE USER UPSELL BANNER */}
      {!hasMembership ? (
        <div className="rounded-2xl bg-gradient-to-br from-primary-950 via-primary-900 to-slate-900 p-6 sm:p-8 text-white shadow-lg border border-primary-800 relative overflow-hidden">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-500/20 text-accent-400 border border-accent-500/30 text-xs font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Full Platform Privileges</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              💎 Unlock Full Access with ₹100 Membership Card
            </h2>
            <p className="text-sm text-slate-300 mt-2 mb-6">
              As a free user, you can browse and buy sports products. Upgrade to a 334-day Bigchamp card to unlock athlete stays, physio clinics, weekly lucky draws, and wallet cashback!
            </p>

            {/* Privilege Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              <div className="flex items-center gap-2.5 text-xs text-slate-200">
                <span className="text-accent-400 text-base font-bold">✓</span>
                <span>Dormitory athlete stays across Indian cities</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-slate-200">
                <span className="text-accent-400 text-base font-bold">✓</span>
                <span>Priority physio rehab clinic access</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-slate-200">
                <span className="text-accent-400 text-base font-bold">✓</span>
                <span>Exclusive Cookey product (weekly ₹500 lucky draw)</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-slate-200">
                <span className="text-accent-400 text-base font-bold">✓</span>
                <span>₹10 instant cashback + digital wallet</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-slate-200">
                <span className="text-accent-400 text-base font-bold">✓</span>
                <span>10% extra discount for Army / Defense personnel</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-slate-200">
                <span className="text-accent-400 text-base font-bold">✓</span>
                <span>Digital QR Card for partner check-in</span>
              </div>
            </div>

            <Button
              type="button"
              variant="secondary"
              onClick={handleGetCardClick}
              className="font-bold text-sm shadow-md"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Get Membership Card — ₹100
            </Button>
          </div>
        </div>
      ) : (
        /* MEMBER ACTIVE WIDGETS */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className="p-4 border-l-4 border-l-amber-500 bg-slate-900/80 backdrop-blur-xl border border-white/10">
            <div className="flex items-center gap-3">
              <CreditCard className="w-8 h-8 text-amber-400" />
              <div>
                <p className="text-xs text-slate-400 font-medium">Card Status</p>
                <p className="text-sm font-bold text-white">Active Member</p>
              </div>
            </div>
          </Card>

          <Link to="/wallet" className="block">
            <Card className="p-4 border-l-4 border-l-emerald-500 bg-slate-900/80 backdrop-blur-xl border border-white/10 hover:border-emerald-500/50 hover:shadow-md transition-all">
              <div className="flex items-center gap-3">
                <Wallet className="w-8 h-8 text-emerald-400" />
                <div>
                  <p className="text-xs text-slate-400 font-medium">Wallet Balance</p>
                  <p className="text-sm font-bold text-white">₹{balanceRupees}</p>
                </div>
              </div>
            </Card>
          </Link>

          <Link to="/claim-center" className="block">
            <Card className="p-4 border-l-4 border-l-amber-400 bg-slate-900/80 backdrop-blur-xl border border-white/10 hover:border-amber-400/50 hover:shadow-md transition-all">
              <div className="flex items-center gap-3">
                <Gift className="w-8 h-8 text-amber-400" />
                <div>
                  <p className="text-xs text-slate-400 font-medium">Claim Center</p>
                  <p className="text-sm font-bold text-white flex items-center gap-1.5">
                    {hasUnclaimedReward ? (
                      <span className="text-emerald-400 font-extrabold animate-pulse">Reward Ready!</span>
                    ) : (
                      <span className="text-amber-400">Money Drops</span>
                    )}
                  </p>
                </div>
              </div>
            </Card>
          </Link>

          <Card className="p-4 border-l-4 border-l-cyan-500 bg-slate-900/80 backdrop-blur-xl border border-white/10">
            <div className="flex items-center gap-3">
              <Cookie className="w-8 h-8 text-cyan-400" />
              <div>
                <p className="text-xs text-slate-400 font-medium">Cookey Status</p>
                <p className="text-sm font-bold text-white">Eligible</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 border-l-4 border-l-sky-500 bg-slate-900/80 backdrop-blur-xl border border-white/10">
            <div className="flex items-center gap-3">
              <ShoppingBag className="w-8 h-8 text-sky-400" />
              <div>
                <p className="text-xs text-slate-400 font-medium">My Orders</p>
                <p className="text-sm font-bold text-white">0 Active</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Quick Links Section */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Link
          to="/claim-center"
          className="p-5 rounded-2xl bg-slate-900/80 border border-white/10 hover:border-amber-400/50 transition-all hover:shadow-lg group backdrop-blur-xl"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform border border-amber-500/30">
            <Gift className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-white text-sm flex items-center justify-between">
            <span>Claim Rewards</span>
            {hasUnclaimedReward && (
              <span className="text-[10px] font-bold text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 px-1.5 py-0.5 rounded">Ready</span>
            )}
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Claim periodic wallet balance drops and check your reward countdown timers.
          </p>
        </Link>
        <Link
          to="/store"
          className="p-5 rounded-2xl bg-slate-900/80 border border-white/10 hover:border-cyan-400/50 transition-all hover:shadow-lg group backdrop-blur-xl"
        >
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform border border-cyan-500/30">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-white text-sm">Browse Store</h3>
          <p className="text-xs text-slate-400 mt-1">
            Shop cricket bats, jerseys, footballs, and premium sports gear.
          </p>
        </Link>

        <Link
          to="/orders"
          className="p-5 rounded-2xl bg-slate-900/80 border border-white/10 hover:border-cyan-400/50 transition-all hover:shadow-lg group backdrop-blur-xl"
        >
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform border border-cyan-500/30">
            <Clock className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-white text-sm">My Orders</h3>
          <p className="text-xs text-slate-400 mt-1">
            Track real-time shipment updates, invoices, and purchase history.
          </p>
        </Link>

        <Link
          to="/profile"
          className="p-5 rounded-2xl bg-slate-900/80 border border-white/10 hover:border-cyan-400/50 transition-all hover:shadow-lg group backdrop-blur-xl"
        >
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform border border-cyan-500/30">
            <Shield className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-white text-sm">Profile & Settings</h3>
          <p className="text-xs text-slate-400 mt-1">
            Manage your personal contact details, security, and addresses.
          </p>
        </Link>
      </div>
    </div>
  );
}
