import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Search,
  RefreshCw,
  Loader2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { walletApi } from '../services/apiClient';

export default function WalletPage({ user, onOpenAuth, onWalletRefresh, onNavigate }) {
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const loadWallet = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const [sumRes, txRes] = await Promise.all([
        walletApi.getSummary(),
        walletApi.getTransactions(0, 100),
      ]);
      setSummary(sumRes);
      setTransactions(txRes?.items || sumRes?.recent_transactions || []);
      if (onWalletRefresh && sumRes?.wallet) {
        onWalletRefresh(sumRes.wallet.balance_paise || 0);
      }
    } catch (err) {
      setError(err.message || 'Failed to load wallet');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWallet();
  }, [user]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((t) => {
      if (filterType === 'CREDIT' && t.direction !== 'CREDIT') return false;
      if (filterType === 'DEBIT' && t.direction !== 'DEBIT') return false;
      if (
        filterType === 'REWARD' &&
        !['REWARD', 'REFUND', 'CLAIM'].includes((t.transaction_type || '').toUpperCase())
      ) {
        return false;
      }
      if (q) {
        const text = `${t.description || ''} ${t.transaction_type || ''} ${t.reference_id || ''}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, filterType, searchQuery]);

  if (!user) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-6 py-16 bg-white">
        <div className="max-w-md w-full rounded-3xl border border-gray-200 p-8 text-center shadow-sm">
          <ShieldCheck className="w-12 h-12 text-[#1a1a21] mx-auto mb-3" />
          <h2 className="font-display text-2xl font-bold text-[#1a1a21]">Sign In to View Wallet</h2>
          <p className="text-xs text-gray-500 mt-2 mb-6">
            Access your Bigchamp digital wallet balance, cashback rewards, and transaction history.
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

  const balanceRupees = ((summary?.wallet?.balance_paise || 0) / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const creditedRupees = ((summary?.total_credited_paise || 0) / 100).toLocaleString('en-IN');
  const debitedRupees = ((summary?.total_debited_paise || 0) / 100).toLocaleString('en-IN');

  return (
    <div className="min-h-[80vh] bg-white">
      <section className="bg-gradient-to-br from-[#f6f8fb] via-white to-[#eef4f2] border-b border-gray-100 py-8 lg:py-10">
        <div className="max-w-[1140px] mx-auto px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <button
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[#1a1a21] mb-2 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Overview
            </button>
            <h1 className="font-display text-3xl lg:text-4xl font-semibold text-[#1a1a21]">
              My Bigchamp Wallet
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Use your wallet balance directly at checkout for gear, stays, and medical sessions.
            </p>
          </div>
          <button
            onClick={loadWallet}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-[#1a1a21] self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
      </section>

      <section className="max-w-[1140px] mx-auto px-6 py-8 space-y-8">
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20 text-gray-500 text-sm gap-2">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading wallet...
          </div>
        ) : (
          <>
            {/* Balance & Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-3xl bg-[#18181f] text-white p-6 flex flex-col justify-between shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-white/60">
                    Available Balance
                  </span>
                  <Wallet className="w-5 h-5 text-emerald-400" />
                </div>
                <p className="font-display text-4xl font-bold mt-4">₹{balanceRupees}</p>
                <div className="mt-5 flex gap-2">
                  <button
                    onClick={() => onNavigate('/shop')}
                    className="inline-flex items-center gap-1.5 bg-white text-[#1a1a21] text-xs font-semibold px-4 py-2 rounded-full hover:bg-gray-100 transition"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> Spend at Store
                  </button>
                  <button
                    onClick={() => onNavigate('/membership')}
                    className="inline-flex items-center gap-1.5 bg-white/10 text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-white/20 transition"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Membership
                  </button>
                </div>
              </div>

              <div className="rounded-3xl border border-gray-200 bg-[#fafafa] p-6 flex flex-col justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Total Credited
                </span>
                <p className="font-display text-3xl font-bold text-emerald-700 mt-3">
                  +₹{creditedRupees}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  Includes refunds, draw prizes &amp; rewards
                </p>
              </div>

              <div className="rounded-3xl border border-gray-200 bg-[#fafafa] p-6 flex flex-col justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Total Spent
                </span>
                <p className="font-display text-3xl font-bold text-[#1a1a21] mt-3">
                  ₹{debitedRupees}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  {summary?.total_transactions || 0} completed transaction(s)
                </p>
              </div>
            </div>

            {/* Transaction Ledger */}
            <div className="rounded-3xl border border-gray-200 bg-white p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="font-display text-xl font-semibold text-[#1a1a21]">
                  Transaction History
                </h2>

                <div className="flex flex-wrap items-center gap-2">
                  {['ALL', 'CREDIT', 'DEBIT', 'REWARD'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilterType(f)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                        filterType === f
                          ? 'bg-[#1a1a21] text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
                    </button>
                  ))}
                  <div className="relative ml-1">
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search..."
                      className="pl-8 pr-3 py-1.5 rounded-full border border-gray-200 text-xs focus:outline-none focus:border-[#1a1a21]"
                    />
                  </div>
                </div>
              </div>

              {filtered.length === 0 ? (
                <div className="text-center py-12 text-xs text-gray-500">
                  No wallet transactions found.
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {filtered.map((txn) => {
                    const isCredit = txn.direction === 'CREDIT';
                    const amt = ((txn.amount_paise || 0) / 100).toLocaleString('en-IN', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    });
                    return (
                      <div
                        key={txn.id || txn._id || txn.created_at}
                        className="py-3.5 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                              isCredit
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {isCredit ? (
                              <ArrowDownLeft className="w-4 h-4" />
                            ) : (
                              <ArrowUpRight className="w-4 h-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#1a1a21] truncate">
                              {txn.description || txn.transaction_type || 'Wallet Transaction'}
                            </p>
                            <p className="text-[11px] text-gray-400">
                              {txn.created_at
                                ? new Date(txn.created_at).toLocaleString('en-IN', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })
                                : ''}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`font-display text-sm font-bold shrink-0 ${
                            isCredit ? 'text-emerald-700' : 'text-[#1a1a21]'
                          }`}
                        >
                          {isCredit ? '+' : '-'}₹{amt}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
