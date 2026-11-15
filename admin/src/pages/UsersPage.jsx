import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import {
  Users,
  ShieldCheck,
  Search,
  CheckCircle2,
  XCircle,
  ShoppingBag,
  Crown,
  Calendar,
  Phone,
  Mail,
  User,
  Eye,
  ArrowRight,
  TrendingUp,
  RefreshCw,
  Ban,
  Check,
  X,
  CreditCard,
  Package,
  Wallet,
  PlusCircle,
  MinusCircle,
  History,
  Copy,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState({
    total_users: 0,
    total_normal: 0,
    total_members: 0,
    new_7d: 0,
  });
  const [loading, setLoading] = useState(true);

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [accountType, setAccountType] = useState(''); // '' | 'NORMAL' | 'MEMBER'
  const [statusFilter, setStatusFilter] = useState(''); // '' | 'ACTIVE' | 'SUSPENDED'
  const [page, setPage] = useState(1);
  const limit = 15;

  // Inspect Modal
  const [inspectModalOpen, setInspectModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);

  // Wallet Ledger & Adjustment in Modal
  const [walletDetails, setWalletDetails] = useState(null);
  const [walletLoading, setWalletLoading] = useState(false);
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [adjustDirection, setAdjustDirection] = useState('CREDIT'); // CREDIT | DEBIT
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustReason, setAdjustReason] = useState('');
  const [adjustNotes, setAdjustNotes] = useState('');
  const [adjustSubmitting, setAdjustSubmitting] = useState(false);
  const [adjustError, setAdjustError] = useState('');
  const [copiedTxn, setCopiedTxn] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = {
        skip: (page - 1) * limit,
        limit,
      };
      if (search.trim()) params.search = search.trim();
      if (accountType) params.account_type = accountType;
      if (statusFilter) params.status = statusFilter;

      const res = await api.get('/admin/users', { params });
      const data = res.data || res;
      setUsers(data.items || []);
      setTotal(data.total || 0);
      if (data.stats) {
        setStats(data.stats);
      }
    } catch (err) {
      console.error('Error fetching registered users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, accountType, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const loadUserWallet = async (userId) => {
    try {
      setWalletLoading(true);
      const res = await api.get(`/wallet/admin/wallets/${userId}`);
      setWalletDetails(res.data || res);
    } catch (err) {
      console.error('Error loading wallet details:', err);
    } finally {
      setWalletLoading(false);
    }
  };

  const handleInspectUser = async (userId) => {
    setInspectModalOpen(true);
    setDetailLoading(true);
    setSelectedUser(null);
    setWalletDetails(null);
    try {
      const res = await api.get(`/admin/users/${userId}`);
      const userData = res.data || res;
      setSelectedUser(userData);
      loadUserWallet(userId);
    } catch (err) {
      console.error('Error inspecting user:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleToggleStatus = async (user) => {
    const newStatus = !user.is_active;
    const confirmMsg = newStatus
      ? `Activate account for ${user.full_name}?`
      : `Suspend account for ${user.full_name}? They will not be able to log in.`;
    if (!window.confirm(confirmMsg)) return;

    try {
      setStatusUpdating(true);
      await api.patch(`/admin/users/${user.id || user._id}/status`, {
        is_active: newStatus,
      });

      // Update in local list
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, is_active: newStatus } : u))
      );
      if (selectedUser && selectedUser.id === user.id) {
        setSelectedUser({ ...selectedUser, is_active: newStatus });
      }
    } catch (err) {
      alert('Failed to update user status: ' + (err.response?.data?.detail || err.message));
    } finally {
      setStatusUpdating(false);
    }
  };

  const handlePerformAdjustment = async (e) => {
    e.preventDefault();
    setAdjustError('');
    const amt = parseFloat(adjustAmount);
    if (isNaN(amt) || amt <= 0) {
      setAdjustError('Please enter a valid positive amount in Rupees.');
      return;
    }
    if (!adjustReason.trim()) {
      setAdjustError('A mandatory reason is required for audited ledger adjustments.');
      return;
    }

    try {
      setAdjustSubmitting(true);
      await api.post('/wallet/admin/adjust', {
        user_id: selectedUser.id,
        direction: adjustDirection,
        amount_rupees: amt,
        reason: adjustReason.trim(),
        notes: adjustNotes.trim() || undefined,
      });

      // Refresh wallet & user detail
      await loadUserWallet(selectedUser.id);
      const res = await api.get(`/admin/users/${selectedUser.id}`);
      setSelectedUser(res.data || res);
      fetchUsers();

      // Reset form & close
      setAdjustModalOpen(false);
      setAdjustAmount('');
      setAdjustReason('');
      setAdjustNotes('');
    } catch (err) {
      setAdjustError(err.response?.data?.detail || 'Adjustment failed: ' + err.message);
    } finally {
      setAdjustSubmitting(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedTxn(text);
    setTimeout(() => setCopiedTxn(null), 2000);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Registered Customers &amp; Wallets
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Authoritative directory of customer accounts, verified wallet balances, and ledger audits.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchUsers}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 border-slate-200 bg-white flex items-center gap-3.5 shadow-xs">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{stats.total_users}</div>
            <div className="text-xs text-slate-500 font-medium">Total Registered</div>
          </div>
        </Card>

        <Card className="p-4 border-slate-200 bg-white flex items-center gap-3.5 shadow-xs">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{stats.total_normal}</div>
            <div className="text-xs text-slate-500 font-medium">Normal Users (Free)</div>
          </div>
        </Card>

        <Card className="p-4 border-slate-200 bg-white flex items-center gap-3.5 shadow-xs">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-amber-700">{stats.total_members}</div>
            <div className="text-xs text-slate-500 font-medium">VIP Athlete Members</div>
          </div>
        </Card>

        <Card className="p-4 border-slate-200 bg-white flex items-center gap-3.5 shadow-xs">
          <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-purple-700">{stats.new_7d}</div>
            <div className="text-xs text-slate-500 font-medium">Joined Last 7 Days</div>
          </div>
        </Card>
      </div>

      {/* Filter Tabs and Search Toolbar */}
      <Card className="p-4 border-slate-200 bg-white shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Account Type Tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-lg bg-slate-100 border border-slate-200 w-fit">
            <button
              type="button"
              onClick={() => {
                setAccountType('');
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                accountType === ''
                  ? 'bg-white text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Users ({stats.total_users})
            </button>
            <button
              type="button"
              onClick={() => {
                setAccountType('NORMAL');
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
                accountType === 'NORMAL'
                  ? 'bg-white text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5 text-emerald-600" />
              <span>Normal ({stats.total_normal})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAccountType('MEMBER');
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
                accountType === 'MEMBER'
                  ? 'bg-white text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Crown className="w-3.5 h-3.5 text-amber-500" />
              <span>VIP Members ({stats.total_members})</span>
            </button>
          </div>

          {/* Search Bar & Status Dropdown */}
          <div className="flex items-center gap-2">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search name, email, mobile..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-primary-500 bg-slate-50"
              />
            </form>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-primary-500 bg-slate-50 text-slate-700"
            >
              <option value="">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="SUSPENDED">Suspended</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Main Customers Table */}
      <Card className="border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Contact Details</th>
                <th className="py-3.5 px-4">Account Tier</th>
                <th className="py-3.5 px-4">Wallet Balance</th>
                <th className="py-3.5 px-4">Membership Card</th>
                <th className="py-3.5 px-4">Joined Date</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-primary-500" />
                    <span>Loading registered users...</span>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <Users className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="font-medium text-slate-600">No users found matching your filters.</p>
                    <p className="text-xs text-slate-400 mt-1">Try clearing your search query or tab selection.</p>
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isMember = u.has_membership || u.account_type === 'VIP Member';
                  const initial = u.full_name ? u.full_name[0].toUpperCase() : 'U';
                  const balanceInr = u.wallet?.balance_inr != null ? u.wallet.balance_inr.toFixed(2) : '0.00';

                  return (
                    <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Customer Info */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                              isMember
                                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                : 'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}
                          >
                            {initial}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              <span>{u.full_name}</span>
                              {isMember && <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                            </div>
                            <div className="text-[11px] font-mono text-slate-400 truncate max-w-[140px]">
                              ID: {u.id}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5 text-xs">
                          {u.email && (
                            <div className="flex items-center gap-1.5 text-slate-700">
                              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="truncate max-w-[170px]">{u.email}</span>
                            </div>
                          )}
                          {u.mobile && (
                            <div className="flex items-center gap-1.5 text-slate-600 font-mono text-[11px]">
                              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{u.mobile}</span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Account Tier */}
                      <td className="py-3.5 px-4">
                        {isMember ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            <Crown className="w-3.5 h-3.5 text-amber-600" />
                            <span>VIP Athlete</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                            <ShoppingBag className="w-3.5 h-3.5 text-slate-400" />
                            <span>Normal User</span>
                          </span>
                        )}
                      </td>

                      {/* Wallet Balance */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <Wallet className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="font-bold text-slate-900 text-xs">₹{balanceInr}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 uppercase font-mono">
                          {u.wallet?.status || 'ACTIVE'}
                        </span>
                      </td>

                      {/* Membership Card */}
                      <td className="py-3.5 px-4">
                        {isMember && u.membership ? (
                          <div className="font-mono text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 w-fit">
                            {u.membership.card_number || 'ACTIVE'}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>

                      {/* Joined Date */}
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {formatDate(u.created_at)}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        {u.is_active ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                            <XCircle className="w-3 h-3 text-rose-600" />
                            Suspended
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleInspectUser(u.id)}
                            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                            title="Inspect Profile & Wallet"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleStatus(u)}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              u.is_active
                                ? 'text-rose-600 hover:bg-rose-50'
                                : 'text-emerald-600 hover:bg-emerald-50'
                            }`}
                            title={u.is_active ? 'Suspend Account' : 'Activate Account'}
                          >
                            {u.is_active ? <Ban className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Showing <span className="font-bold text-slate-800">{users.length}</span> of{' '}
            <span className="font-bold text-slate-800">{total}</span> customers (Page {page} of{' '}
            {totalPages})
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>

      {/* Customer Inspection & Wallet Modal */}
      {inspectModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto relative animate-in fade-in zoom-in-95">
            {/* Modal Close Button */}
            <button
              type="button"
              onClick={() => setInspectModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {detailLoading ? (
              <div className="py-16 text-center text-slate-400">
                <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-primary-500" />
                <p>Loading customer profile...</p>
              </div>
            ) : selectedUser ? (
              <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold ${
                      selectedUser.has_membership
                        ? 'bg-amber-100 text-amber-800 border-2 border-amber-300'
                        : 'bg-slate-100 text-slate-700 border-2 border-slate-200'
                    }`}
                  >
                    {selectedUser.full_name ? selectedUser.full_name[0].toUpperCase() : 'U'}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <span>{selectedUser.full_name}</span>
                      {selectedUser.has_membership ? (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
                          <Crown className="w-3.5 h-3.5 text-amber-600" />
                          <span>VIP Member</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          Normal User
                        </span>
                      )}
                    </h2>
                    <p className="text-xs font-mono text-slate-400">ID: {selectedUser.id}</p>
                  </div>
                </div>

                {/* Contact & Tier Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Contact Details
                    </div>
                    <div className="text-xs text-slate-700 flex items-center gap-2">
                      <Mail className="w-4 h-4 text-slate-400" />
                      <span>{selectedUser.email || 'No email provided'}</span>
                    </div>
                    <div className="text-xs text-slate-700 flex items-center gap-2">
                      <Phone className="w-4 h-4 text-slate-400" />
                      <span>{selectedUser.mobile || 'No mobile provided'}</span>
                    </div>
                    <div className="text-xs text-slate-700 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span>Registered on {formatDate(selectedUser.created_at)}</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Tier &amp; Activity
                    </div>
                    <div className="text-xs text-slate-700 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-amber-600" />
                      <span>Card: {selectedUser.membership?.card_number || 'None (Free Tier)'}</span>
                    </div>
                    <div className="text-xs text-slate-700 flex items-center gap-2">
                      <Package className="w-4 h-4 text-blue-600" />
                      <span>Orders Placed: {selectedUser.orders_summary?.total_orders || 0}</span>
                    </div>
                    <div className="text-xs text-slate-700 flex items-center gap-2">
                      <User className="w-4 h-4 text-slate-400" />
                      <span>Referral Code: {selectedUser.referral_code || 'None'}</span>
                    </div>
                  </div>
                </div>

                {/* Authoritative Customer Wallet Card */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-md space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                        <Wallet className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs uppercase tracking-wider text-slate-400 font-bold">
                          Customer Wallet Balance
                        </div>
                        <div className="text-2xl font-black text-white">
                          ₹
                          {walletDetails?.wallet
                            ? (walletDetails.wallet.balance_paise / 100).toFixed(2)
                            : (selectedUser.wallet?.balance_inr || 0).toFixed(2)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAdjustDirection('CREDIT');
                          setAdjustModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <PlusCircle className="w-4 h-4" />
                        <span>Credit Funds</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAdjustDirection('DEBIT');
                          setAdjustModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <MinusCircle className="w-4 h-4" />
                        <span>Debit Funds</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-700 text-xs">
                    <div>
                      <span className="text-slate-400">Total Credited: </span>
                      <strong className="text-emerald-400">
                        +₹
                        {walletDetails
                          ? (walletDetails.total_credited_paise / 100).toFixed(2)
                          : '0.00'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Total Debited: </span>
                      <strong className="text-rose-400">
                        -₹
                        {walletDetails
                          ? (walletDetails.total_debited_paise / 100).toFixed(2)
                          : '0.00'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Status: </span>
                      <strong className="text-amber-300">
                        {walletDetails?.wallet?.status || selectedUser.wallet?.status || 'ACTIVE'}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Transaction Ledger Table in Modal */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <History className="w-4 h-4 text-primary-600" />
                      <span>Wallet Audit Ledger ({walletDetails?.total_transactions || 0})</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => loadUserWallet(selectedUser.id)}
                      className="text-xs text-primary-600 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${walletLoading ? 'animate-spin' : ''}`} />
                      <span>Refresh Ledger</span>
                    </button>
                  </div>

                  {walletLoading ? (
                    <div className="py-8 text-center text-slate-400">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary-500 mb-1" />
                      <p className="text-xs">Loading ledger entries...</p>
                    </div>
                  ) : walletDetails?.recent_transactions?.length > 0 ? (
                    <div className="border border-slate-200 rounded-xl overflow-hidden max-h-56 overflow-y-auto divide-y divide-slate-100">
                      {walletDetails.recent_transactions.map((txn) => {
                        const isCredit = txn.direction === 'CREDIT';
                        const amtRupees = (txn.amount_paise / 100).toFixed(2);
                        const isCopied = copiedTxn === txn.transaction_id;

                        return (
                          <div key={txn.id || txn.transaction_id} className="p-3 text-xs flex items-center justify-between hover:bg-slate-50">
                            <div className="min-w-0 pr-3">
                              <div className="font-bold text-slate-800 truncate">
                                {txn.reason || txn.description}
                              </div>
                              <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono mt-0.5">
                                <span>{txn.transaction_id}</span>
                                <button
                                  type="button"
                                  onClick={() => handleCopy(txn.transaction_id)}
                                  className="hover:text-primary-600 cursor-pointer"
                                  title="Copy Transaction ID"
                                >
                                  {isCopied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                                </button>
                                <span>&bull;</span>
                                <span>{formatDate(txn.created_at)}</span>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <span className={`font-black ${isCredit ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {isCredit ? '+' : '-'}₹{amtRupees}
                              </span>
                              <div className="text-[10px] text-slate-400 font-mono">
                                Bal: ₹{(txn.balance_after_paise / 100).toFixed(2)}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 py-4 text-center border border-dashed border-slate-200 rounded-xl">
                      No ledger transactions recorded yet for this customer.
                    </p>
                  )}
                </div>

                {/* VIP Membership Card Details if Active */}
                {selectedUser.has_membership && selectedUser.membership && (
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-amber-100/70 border border-amber-300">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                        <Crown className="w-4 h-4 text-amber-600" />
                        <span>Active VIP Membership Pass</span>
                      </span>
                      <span className="text-xs font-bold font-mono text-amber-900 bg-amber-200/60 px-2 py-0.5 rounded">
                        {selectedUser.membership.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs text-amber-950">
                      <div>
                        Card Number: <strong>{selectedUser.membership.card_number}</strong>
                      </div>
                      <div>
                        Plan: <strong>{selectedUser.membership.plan_name}</strong>
                      </div>
                      <div>
                        Activated: <strong>{formatDate(selectedUser.membership.activated_at)}</strong>
                      </div>
                      <div>
                        Valid Till: <strong>{formatDate(selectedUser.membership.valid_till)}</strong>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Bar in Modal */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(selectedUser)}
                    disabled={statusUpdating}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      selectedUser.is_active
                        ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    }`}
                  >
                    {selectedUser.is_active ? <Ban className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                    <span>{selectedUser.is_active ? 'Suspend Account' : 'Activate Account'}</span>
                  </button>

                  <Button variant="secondary" onClick={() => setInspectModalOpen(false)}>
                    Close
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-slate-400 text-center py-10">Unable to load customer details.</p>
            )}
          </div>
        </div>
      )}

      {/* Admin Wallet Adjustment Dialog Modal */}
      {adjustModalOpen && selectedUser && (
        <div className="fixed inset-0 z-60 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                {adjustDirection === 'CREDIT' ? (
                  <PlusCircle className="w-5 h-5 text-emerald-600" />
                ) : (
                  <MinusCircle className="w-5 h-5 text-rose-600" />
                )}
                <span>{adjustDirection === 'CREDIT' ? 'Credit' : 'Debit'} Customer Wallet</span>
              </h3>
              <button
                type="button"
                onClick={() => setAdjustModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Customer: <strong>{selectedUser.full_name}</strong> ({selectedUser.email || selectedUser.mobile})
            </p>

            {adjustError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{adjustError}</span>
              </div>
            )}

            <form onSubmit={handlePerformAdjustment} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Amount (in Rupees) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="100.00"
                    required
                    value={adjustAmount}
                    onChange={(e) => setAdjustAmount(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-primary-500 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mandatory Audit Reason <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Promotional cashback, Customer resolution, Return credit"
                  required
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Internal Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Additional context or ticket reference..."
                  value={adjustNotes}
                  onChange={(e) => setAdjustNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-primary-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setAdjustModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={adjustSubmitting}
                  className={adjustDirection === 'CREDIT' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-rose-600 hover:bg-rose-500'}
                >
                  {adjustSubmitting ? 'Posting Ledger...' : `Confirm ${adjustDirection}`}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
