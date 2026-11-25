import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  ShieldAlert,
  Clock,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  RefreshCw,
  Loader2,
  Coins,
  History,
  Search,
  Filter,
  CreditCard,
  Sparkles,
  Gift,
  ArrowRight,
} from 'lucide-react';
import { PageHeader } from '../../components/shared/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import walletService from '../../services/walletService';
import { useWalletStore } from '../../store/walletStore';

export default function WalletPage() {
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedTxn, setCopiedTxn] = useState(null);

  // Filters & Search
  const [filterType, setFilterType] = useState('ALL'); // ALL | CREDIT | DEBIT | REFUND | REWARD
  const [searchQuery, setSearchQuery] = useState('');

  const { fetchWallet: refreshGlobalWallet } = useWalletStore();

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [sumRes, txnsRes] = await Promise.all([
        walletService.getMyWallet(),
        walletService.getMyTransactions({ skip: 0, limit: 100 }),
      ]);
      setSummary(sumRes);
      setTransactions(txnsRes?.items || sumRes?.recent_transactions || []);
      // Also sync global header
      refreshGlobalWallet();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load wallet data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedTxn(text);
    setTimeout(() => setCopiedTxn(null), 2000);
  };

  const wallet = summary?.wallet;
  const balanceRupees = wallet ? (wallet.balance_paise / 100).toFixed(2) : '0.00';
  const creditedRupees = summary ? (summary.total_credited_paise / 100).toFixed(2) : '0.00';
  const debitedRupees = summary ? (summary.total_debited_paise / 100).toFixed(2) : '0.00';

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((txn) => {
      // 1. Tab filter
      if (filterType === 'CREDIT' && txn.direction !== 'CREDIT') return false;
      if (filterType === 'DEBIT' && txn.direction !== 'DEBIT') return false;
      if (filterType === 'REFUND' && !['REFUND', 'PAYMENT_REVERSAL', 'REFUND_CREDIT'].includes(txn.transaction_type)) return false;
      if (filterType === 'REWARD' && !['REWARD', 'CASHBACK', 'REWARD_CREDIT', 'CASHBACK_CREDIT'].includes(txn.transaction_type)) return false;

      // 2. Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesId = txn.transaction_id?.toLowerCase().includes(q);
        const matchesReason = txn.reason?.toLowerCase().includes(q);
        const matchesDesc = txn.description?.toLowerCase().includes(q);
        const matchesType = txn.transaction_type?.toLowerCase().includes(q);
        if (!matchesId && !matchesReason && !matchesDesc && !matchesType) return false;
      }

      return true;
    });
  }, [transactions, filterType, searchQuery]);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Digital Wallet & Ledger"
          description="View your verified wallet balance, live audit ledger, and transaction history."
          backLink="/store"
          backText="Back to Store"
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={loadData}
          leftIcon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
        >
          Refresh
        </Button>
      </div>

      {loading ? (
        <div className="min-h-[40vh] flex items-center justify-center p-8">
          <div className="text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto" />
            <p className="text-sm text-slate-500 font-medium">Loading verified wallet balance & ledger...</p>
          </div>
        </div>
      ) : error ? (
        <Card className="p-8 text-center space-y-3 border border-rose-200 bg-rose-50/50">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
          <h3 className="font-bold text-slate-800">Unable to load wallet</h3>
          <p className="text-xs text-slate-500">{error}</p>
          <Button variant="outline" size="sm" onClick={loadData}>
            Retry
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left Column: Wallet Balance & Stats */}
          <div className="space-y-4">
            {/* Primary Balance Card */}
            <Card className="p-6 bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 text-white rounded-2xl shadow-lg space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider uppercase opacity-90">
                  Available Balance
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-white/20 uppercase tracking-wider backdrop-blur-sm">
                  {wallet?.status || 'ACTIVE'}
                </span>
              </div>

              <div>
                <h2 className="text-4xl font-black tracking-tight">₹{balanceRupees}</h2>
                <div className="flex items-center justify-between text-xs opacity-80 mt-1 font-mono">
                  <span>Currency: {wallet?.currency || 'INR'}</span>
                  <span>Wallet ID: {wallet?.id ? `${wallet.id.slice(0, 8)}...` : 'ACTIVE'}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 text-[11px] opacity-90 flex justify-between items-center">
                <span className="flex items-center gap-1 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                  Server Verified
                </span>
                <span className="font-mono text-[10px]">Paise Safe</span>
              </div>
            </Card>

            {/* Quick Stats Card */}
            <Card className="p-4 border border-slate-200 divide-y divide-slate-200 text-xs bg-white backdrop-blur-xl">
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-slate-500">Lifetime Credited</span>
                <span className="font-bold text-emerald-400">+₹{creditedRupees}</span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-slate-500">Lifetime Debited</span>
                <span className="font-bold text-rose-400">-₹{debitedRupees}</span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-slate-500">Total Transactions</span>
                <span className="font-bold text-[#18384e]">{summary?.total_transactions || transactions.length}</span>
              </div>
            </Card>

            {/* Security Notice */}
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Your wallet is secured with an authoritative, append-only ledger. All credits and deductions are recorded with immutable transaction identifiers.
              </p>
            </div>

            {/* Claim Rewards Card */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500/15 via-amber-500/5 to-transparent border border-amber-500/30 text-xs space-y-2.5">
              <div className="flex items-center gap-2 text-amber-300 font-bold">
                <Gift className="w-4 h-4 text-amber-400" />
                <span>Claim Center</span>
              </div>
              <p className="text-slate-600 leading-relaxed text-[11px]">
                Active VIP passholder? Claim your periodic money drops directly into your wallet.
              </p>
              <Link
                to="/claim-center"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:text-amber-300 underline"
              >
                Go to Claim Center <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Column: Transaction Ledger Table with Search & Filter Tabs */}
          <Card className="p-6 md:col-span-2 border border-slate-200 bg-white backdrop-blur-xl space-y-4">
            {/* Header + Filter Tabs */}
            <div className="space-y-3 pb-3 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-emerald-400" />
                  <h3 className="font-bold text-[#18384e] text-sm uppercase tracking-wider">
                    Transaction Ledger
                  </h3>
                </div>
                <span className="text-xs text-slate-500">
                  {filteredTransactions.length} of {transactions.length} records
                </span>
              </div>

              {/* Search Bar + Tabs */}
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by ID, reason, or notes..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 bg-slate-50 text-white placeholder-slate-500"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="text-xs text-slate-500 hover:text-white absolute right-2.5 top-1/2 -translate-y-1/2"
                    >
                      ×
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
                  {['ALL', 'CREDIT', 'DEBIT', 'REFUND', 'REWARD'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setFilterType(tab)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        filterType === tab
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-white/5 text-slate-600 hover:bg-white/10 border border-slate-100'
                      }`}
                    >
                      {tab === 'ALL' ? 'All' : tab.charAt(0) + tab.slice(1).toLowerCase() + 's'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Transactions List */}
            {filteredTransactions.length === 0 ? (
              <div className="py-12 text-center space-y-2">
                <Coins className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-sm font-bold text-[#18384e]">
                  {transactions.length === 0 ? 'No transactions recorded yet' : 'No matching transactions'}
                </p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {transactions.length === 0
                    ? 'Your wallet is ready with ₹0.00. Credits from purchases, promotional rewards, and refunds will appear here.'
                    : 'Try adjusting your search query or tab filter.'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 max-h-[520px] overflow-y-auto pr-1">
                {filteredTransactions.map((txn) => {
                  const isCredit = txn.direction === 'CREDIT';
                  const amtRupees = (txn.amount_paise / 100).toFixed(2);
                  const isCopied = copiedTxn === txn.transaction_id;
                  const dateStr = new Date(txn.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  return (
                    <div
                      key={txn.id || txn.transaction_id}
                      className="py-3 flex items-center justify-between text-xs hover:bg-white/5 px-2 rounded-xl transition-colors"
                    >
                      <div className="flex items-start gap-3 min-w-0 pr-3">
                        <div
                          className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                            isCredit
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {isCredit ? (
                            <ArrowDownLeft className="w-4 h-4" />
                          ) : (
                            <ArrowUpRight className="w-4 h-4" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="font-bold text-[#18384e] truncate">
                            {txn.reason || txn.description || 'Wallet Transaction'}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                            <span className="font-mono text-slate-500 inline-flex items-center gap-1">
                              {txn.transaction_id}
                              <button
                                type="button"
                                onClick={() => handleCopy(txn.transaction_id)}
                                className="hover:text-emerald-400 cursor-pointer text-slate-500"
                                title="Copy ID"
                              >
                                {isCopied ? (
                                  <Check className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                            </span>
                            <span>&bull;</span>
                            <span>{dateStr}</span>
                            {txn.transaction_type && (
                              <>
                                <span>&bull;</span>
                                <span className="uppercase text-[10px] font-semibold text-slate-500">
                                  {txn.transaction_type}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`font-black text-sm ${
                            isCredit ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {isCredit ? '+' : '-'}₹{amtRupees}
                        </span>
                        <p className="text-[10px] text-slate-500 mt-0.5 font-mono">
                          Bal: ₹{(txn.balance_after_paise / 100).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
