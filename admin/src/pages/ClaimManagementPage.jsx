import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import {
  Gift,
  Clock,
  Coins,
  ShieldCheck,
  TrendingUp,
  RefreshCw,
  Save,
  CheckCircle2,
  AlertCircle,
  Users,
  Search,
  Filter,
  ArrowRight,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Sliders,
  History,
  Lock,
  Unlock,
  Power,
  PauseCircle,
  PlayCircle,
  AlertTriangle,
} from 'lucide-react';
import claimAdminService from '../services/claimAdminService';

export default function ClaimManagementPage() {
  const [activeTab, setActiveTab] = useState('config'); // 'config' | 'transactions' | 'members'
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null); // { type: 'success' | 'error', text: '' }

  // Analytics
  const [analytics, setAnalytics] = useState({
    total_successful_claims: 0,
    total_claimed_inr: 0,
    budget_remaining_inr: null,
    today_claims_count: 0,
    today_claimed_inr: 0,
    unique_members_rewarded: 0,
  });

  // Config Form
  const [config, setConfig] = useState({
    enabled: true,
    claim_amount_rupees: 100.0,
    interval_value: 30,
    interval_unit: 'DAYS',
    first_claim_policy: 'IMMEDIATE',
    campaign_total_budget_rupees: null,
    max_claims_per_user: null,
    description: '',
    configuration_version: 1,
    last_updated_at: null,
    updated_by: 'system',
  });

  // Transactions list
  const [transactions, setTransactions] = useState([]);
  const [txnTotal, setTxnTotal] = useState(0);
  const [txnLoading, setTxnLoading] = useState(false);
  const [txnPage, setTxnPage] = useState(1);
  const [txnStatusFilter, setTxnStatusFilter] = useState('ALL');
  const [txnUserSearch, setTxnUserSearch] = useState('');

  // Member states list
  const [memberStates, setMemberStates] = useState([]);
  const [membersTotal, setMembersTotal] = useState(0);
  const [membersLoading, setMembersLoading] = useState(false);
  const [membersPage, setMembersPage] = useState(1);

  const limit = 20;

  const loadData = async () => {
    try {
      setLoading(true);
      const [configData, analyticsData] = await Promise.all([
        claimAdminService.getConfig(),
        claimAdminService.getAnalytics(),
      ]);

      setConfig(configData);
      setAnalytics(analyticsData);
    } catch (err) {
      console.error('Failed to load claim config / analytics:', err);
      setStatusMessage({
        type: 'error',
        text: 'Failed to load claim configuration or analytics: ' + (err.response?.data?.detail || err.message),
      });
    } finally {
      setLoading(false);
    }
  };

  const loadTransactions = async () => {
    try {
      setTxnLoading(true);
      const params = {
        skip: (txnPage - 1) * limit,
        limit,
        status: txnStatusFilter !== 'ALL' ? txnStatusFilter : undefined,
      };
      if (txnUserSearch.trim()) {
        params.user_id = txnUserSearch.trim();
      }
      const data = await claimAdminService.getTransactions(params);
      setTransactions(data.items || []);
      setTxnTotal(data.total || 0);
    } catch (err) {
      console.error('Failed to load claim transactions:', err);
    } finally {
      setTxnLoading(false);
    }
  };

  const loadMemberStates = async () => {
    try {
      setMembersLoading(true);
      const params = {
        skip: (membersPage - 1) * limit,
        limit,
      };
      const data = await claimAdminService.getCustomerStates(params);
      setMemberStates(data.items || []);
      setMembersTotal(data.total || 0);
    } catch (err) {
      console.error('Failed to load customer claim states:', err);
    } finally {
      setMembersLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (activeTab === 'transactions') {
      loadTransactions();
    } else if (activeTab === 'members') {
      loadMemberStates();
    }
  }, [activeTab, txnPage, txnStatusFilter, membersPage]);

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setStatusMessage(null);

      const payload = {
        enabled: Boolean(config.enabled),
        claim_amount_rupees: parseFloat(config.claim_amount_rupees),
        interval_value: parseInt(config.interval_value, 10),
        interval_unit: config.interval_unit,
        first_claim_policy: config.first_claim_policy,
        campaign_total_budget_rupees: config.campaign_total_budget_rupees
          ? parseFloat(config.campaign_total_budget_rupees)
          : null,
        max_claims_per_user: config.max_claims_per_user
          ? parseInt(config.max_claims_per_user, 10)
          : null,
        description: config.description || '',
      };

      const updated = await claimAdminService.updateConfig(payload);
      setConfig(updated);
      setStatusMessage({
        type: 'success',
        text: 'Periodic reward claim configuration updated successfully! (v' + (updated.configuration_version || updated.config_version || 1) + ')',
      });

      // Refresh analytics
      const updatedAnalytics = await claimAdminService.getAnalytics();
      setAnalytics(updatedAnalytics);
    } catch (err) {
      console.error('Error saving claim config:', err);
      setStatusMessage({
        type: 'error',
        text: 'Failed to update configuration: ' + (err.response?.data?.detail || err.message),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleProgram = async (e, explicitTargetState) => {
    if (e && e.preventDefault) e.preventDefault();
    try {
      setToggling(true);
      setStatusMessage(null);
      const targetState = typeof explicitTargetState === 'boolean' ? explicitTargetState : !config.enabled;

      const updated = await claimAdminService.toggleProgram(targetState);
      setConfig((prev) => ({
        ...prev,
        ...updated,
        enabled: updated.enabled,
      }));

      setStatusMessage({
        type: 'success',
        text: targetState
          ? 'Periodic Reward Claims feature is now ACTIVATED and running live! Eligible members can claim funds.'
          : 'Periodic Reward Claims feature has been TURNED OFF / PAUSED. All customer claims are immediately blocked.',
      });

      // Refresh analytics
      try {
        const updatedAnalytics = await claimAdminService.getAnalytics();
        setAnalytics(updatedAnalytics);
      } catch (aErr) {
        // non-blocking
      }
    } catch (err) {
      console.error('Failed to toggle claim program:', err);
      setStatusMessage({
        type: 'error',
        text: 'Failed to update feature status: ' + (err.response?.data?.detail || err.message),
      });
    } finally {
      setToggling(false);
    }
  };

  const formatDate = (isoStr) => {
    if (!isoStr) return '—';
    try {
      return new Date(isoStr).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return isoStr;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Membership Periodic Claims
            </h1>
            <Badge variant={config.enabled ? 'success' : 'danger'} size="sm">
              {config.enabled ? '● CAMPAIGN ACTIVE' : '■ CAMPAIGN PAUSED'}
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Dynamic periodic rewards for active VIP passholders & member wallet disbursement.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick 1-Click Master ON/OFF Button */}
          <Button
            variant={config.enabled ? 'danger' : 'brand'}
            size="sm"
            onClick={(e) => handleToggleProgram(e, !config.enabled)}
            isLoading={toggling}
            leftIcon={config.enabled ? <PauseCircle className="w-4 h-4" /> : <PlayCircle className="w-4 h-4" />}
            title={config.enabled ? 'Click to immediately pause periodic claims' : 'Click to immediately activate periodic claims'}
          >
            {config.enabled ? 'Turn OFF Feature' : 'Turn ON Feature'}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              loadData();
              if (activeTab === 'transactions') loadTransactions();
              if (activeTab === 'members') loadMemberStates();
            }}
            isLoading={loading}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
          >
            Refresh
          </Button>
          {activeTab === 'config' && (
            <Button
              variant="brand"
              size="sm"
              onClick={handleSaveConfig}
              isLoading={saving}
              leftIcon={<Save className="w-3.5 h-3.5" />}
            >
              Save Configuration
            </Button>
          )}
        </div>
      </div>

      {/* Status Alert Banner */}
      {statusMessage && (
        <div
          className={`p-3.5 rounded-lg border text-xs sm:text-sm flex items-start justify-between gap-3 ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-800'
              : 'bg-rose-50/80 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
          <button
            onClick={() => setStatusMessage(null)}
            className="text-slate-400 hover:text-slate-600 font-semibold"
          >
            ✕
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <Card padding="sm" className="space-y-1">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
            Total Claims
          </span>
          <div className="text-xl sm:text-2xl font-bold text-slate-900">
            {analytics.total_successful_claims?.toLocaleString() || 0}
          </div>
          <p className="text-[11px] text-slate-400">Lifetime member redemptions</p>
        </Card>

        <Card padding="sm" className="space-y-1">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
            Total Disbursed
          </span>
          <div className="text-xl sm:text-2xl font-bold text-slate-900">
            ₹{(analytics.total_money_claimed_rupees ?? analytics.total_claimed_inr ?? 0).toLocaleString()}
          </div>
          <p className="text-[11px] text-emerald-600 font-medium">Credited to customer wallets</p>
        </Card>

        <Card padding="sm" className="space-y-1">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
            Budget Ceiling
          </span>
          <div className="text-xl sm:text-2xl font-bold text-slate-900">
            {(analytics.budget_remaining_rupees ?? analytics.budget_remaining_inr) !== null
              ? `₹${(analytics.budget_remaining_rupees ?? analytics.budget_remaining_inr).toLocaleString()}`
              : 'Unlimited'}
          </div>
          <p className="text-[11px] text-slate-400">
            {config.campaign_total_budget_rupees
              ? `Cap: ₹${config.campaign_total_budget_rupees.toLocaleString()}`
              : 'No cap set'}
          </p>
        </Card>

        <Card padding="sm" className="space-y-1">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
            Today's Claims
          </span>
          <div className="text-xl sm:text-2xl font-bold text-slate-900">
            {analytics.claims_today ?? analytics.today_claims_count ?? 0}
          </div>
          <p className="text-[11px] text-slate-500 font-medium">
            Claims completed today
          </p>
        </Card>

        <Card padding="sm" className="space-y-1 col-span-2 lg:col-span-1">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
            Eligible Members
          </span>
          <div className="text-xl sm:text-2xl font-bold text-slate-900">
            {analytics.total_eligible_members ?? analytics.unique_members_rewarded ?? 0}
          </div>
          <p className="text-[11px] text-slate-400">Total VIP members</p>
        </Card>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('config')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === 'config'
              ? 'border-amber-500 text-slate-900 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sliders className="w-4 h-4" />
          Campaign Configuration
        </button>
        <button
          onClick={() => setActiveTab('transactions')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === 'transactions'
              ? 'border-amber-500 text-slate-900 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <History className="w-4 h-4" />
          Claim Audit Ledger ({txnTotal})
        </button>
        <button
          onClick={() => setActiveTab('members')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === 'members'
              ? 'border-amber-500 text-slate-900 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          Member Claim States ({membersTotal})
        </button>
      </div>

      {/* TAB 1: Configuration Form */}
      {activeTab === 'config' && (
        <form onSubmit={handleSaveConfig} className="space-y-6">
          <Card padding="md" className="space-y-6">
            <div>
              <h2 className="text-sm sm:text-base font-semibold text-slate-900">
                Periodic Reward Engine Rules
              </h2>
              <p className="text-xs text-slate-500">
                Define reward values, claim cooldown intervals, and budget constraints.
              </p>
            </div>

            {/* Master Toggle Banner with Instant Action */}
            <div
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4.5 rounded-xl border transition-all ${
                config.enabled
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-rose-50/70 border-rose-200'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <label
                    className="text-sm font-bold text-slate-900 cursor-pointer"
                    onClick={(e) => handleToggleProgram(e, !config.enabled)}
                  >
                    Enable Periodic Reward Claims
                  </label>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      config.enabled
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-rose-100 text-rose-800 border border-rose-300'
                    }`}
                  >
                    {config.enabled ? '● ACTIVE & RUNNING' : '■ PAUSED / DISABLED'}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  {config.enabled
                    ? 'When enabled, eligible active VIP passholders can claim periodic wallet cash on port 4000.'
                    : 'When turned off, member claims are instantly paused and customers are shown a clear maintenance notice.'}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={(e) => handleToggleProgram(e, !config.enabled)}
                  disabled={toggling}
                  className={`relative inline-flex h-7 w-12 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 ${
                    config.enabled ? 'bg-emerald-500' : 'bg-slate-300'
                  }`}
                  role="switch"
                  aria-checked={config.enabled}
                  title="Click to instantly toggle periodic claims on/off"
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                      config.enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={(e) => handleToggleProgram(e, !config.enabled)}
                  disabled={toggling}
                  className={`text-xs font-bold px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                    config.enabled
                      ? 'bg-emerald-100/80 text-emerald-800 border-emerald-300 hover:bg-emerald-200'
                      : 'bg-rose-100/80 text-rose-800 border-rose-300 hover:bg-rose-200'
                  }`}
                >
                  {toggling ? 'Updating...' : config.enabled ? 'Turn OFF' : 'Turn ON'}
                </button>
              </div>
            </div>

            {/* Grid of Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Claim Amount */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Claim Reward Amount (₹ INR) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 font-medium text-sm">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={config.claim_amount_rupees}
                    onChange={(e) =>
                      setConfig({ ...config, claim_amount_rupees: e.target.value })
                    }
                    className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 bg-white font-medium"
                    placeholder="100.00"
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  Fixed amount credited to member wallet per successful claim.
                </p>
              </div>

              {/* Interval & Unit */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Cooldown Interval <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="1"
                    required
                    value={config.interval_value}
                    onChange={(e) =>
                      setConfig({ ...config, interval_value: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 bg-white font-medium"
                    placeholder="30"
                  />
                  <select
                    value={config.interval_unit}
                    onChange={(e) =>
                      setConfig({ ...config, interval_unit: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 bg-white font-medium cursor-pointer"
                  >
                    <option value="MINUTES">Minutes</option>
                    <option value="HOURS">Hours</option>
                    <option value="DAYS">Days</option>
                  </select>
                </div>
                <p className="text-[11px] text-slate-400">
                  Cooldown duration before customer can execute next claim.
                </p>
              </div>

              {/* First Claim Policy */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  First Claim Timing <span className="text-rose-500">*</span>
                </label>
                <select
                  value={config.first_claim_policy === 'WAIT_INTERVAL' ? 'AFTER_INTERVAL' : (config.first_claim_policy || 'IMMEDIATE')}
                  onChange={(e) =>
                    setConfig({ ...config, first_claim_policy: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 bg-white font-medium cursor-pointer"
                >
                  <option value="IMMEDIATE">Immediate (Upon Membership Activation)</option>
                  <option value="AFTER_INTERVAL">Wait One Full Interval First</option>
                </select>
                <p className="text-[11px] text-slate-400">
                  Whether member can claim instantly upon joining or must wait 1 cooldown cycle.
                </p>
              </div>

              {/* Total Campaign Budget */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Campaign Budget Ceiling (₹ INR)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 font-medium text-sm">₹</span>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={config.campaign_total_budget_rupees ?? ''}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        campaign_total_budget_rupees: e.target.value ? e.target.value : null,
                      })
                    }
                    className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 bg-white font-medium"
                    placeholder="Leave blank for unlimited"
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  Total platform disbursement ceiling. Claims halt automatically once exhausted.
                </p>
              </div>

              {/* Max Claims Per User */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Max Claims Per Customer
                </label>
                <input
                  type="number"
                  min="1"
                  value={config.max_claims_per_user ?? ''}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      max_claims_per_user: e.target.value ? e.target.value : null,
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 bg-white font-medium"
                  placeholder="Leave blank for unlimited during active membership"
                />
                <p className="text-[11px] text-slate-400">
                  Maximum lifetime claims allowed per member account.
                </p>
              </div>

              {/* Custom Member Message */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Public Member Description / Terms
                </label>
                <input
                  type="text"
                  value={config.description || ''}
                  onChange={(e) => setConfig({ ...config, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 bg-white font-medium"
                  placeholder="e.g., VIP Member Periodic Cash Reward into Bigchamp Wallet."
                />
                <p className="text-[11px] text-slate-400">
                  Displayed on the customer Claim Rewards page.
                </p>
              </div>
            </div>

            {/* Audit Metadata */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-400 gap-2">
              <div>
                Version: <span className="font-semibold text-slate-700">v{config.configuration_version || config.config_version || 1}</span> | Last updated:{' '}
                <span className="font-medium text-slate-600">{formatDate(config.last_updated_at)}</span>
              </div>
              <div>
                Updated by: <span className="font-medium text-slate-600">{config.updated_by || 'Admin'}</span>
              </div>
            </div>

            {/* Submit Bar */}
            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                variant="brand"
                size="md"
                isLoading={saving}
                leftIcon={<Save className="w-4 h-4" />}
              >
                Save Configuration
              </Button>
            </div>
          </Card>
        </form>
      )}

      {/* TAB 2: Claim Transactions Audit Ledger */}
      {activeTab === 'transactions' && (
        <Card padding="none" className="overflow-hidden">
          {/* Filter Bar */}
          <div className="p-4 border-b border-slate-200/80 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-600">Status:</span>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
                {['ALL', 'SUCCESS', 'FAILED'].map((st) => (
                  <button
                    key={st}
                    onClick={() => {
                      setTxnStatusFilter(st);
                      setTxnPage(1);
                    }}
                    className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors cursor-pointer ${
                      txnStatusFilter === st
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter by User ID..."
                  value={txnUserSearch}
                  onChange={(e) => setTxnUserSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setTxnPage(1);
                      loadTransactions();
                    }
                  }}
                  className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white w-48 sm:w-56"
                />
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setTxnPage(1);
                  loadTransactions();
                }}
              >
                Filter
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Claim Ref</th>
                  <th className="py-3 px-4">Member / User</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Claimed At</th>
                  <th className="py-3 px-4">Wallet Txn Ref</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {txnLoading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-slate-400" />
                      Loading claim transactions...
                    </td>
                  </tr>
                ) : transactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      No claim transactions recorded yet.
                    </td>
                  </tr>
                ) : (
                  transactions.map((tx) => (
                    <tr key={tx.id || tx.claim_reference} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-mono font-medium text-slate-900">
                        {tx.claim_reference}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{tx.customer_name || 'Customer'}</div>
                        <div className="text-[11px] text-slate-400">{tx.customer_email || tx.user_id}</div>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        ₹{(tx.claim_amount_paise / 100).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {formatDate(tx.claimed_at)}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                        {tx.wallet_transaction_reference || '—'}
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={tx.claim_status === 'SUCCESS' ? 'success' : 'danger'}
                          size="xs"
                        >
                          {tx.claim_status}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-3 border-t border-slate-200/80 bg-slate-50/50 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing {transactions.length} of {txnTotal} claims
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="secondary"
                size="xs"
                disabled={txnPage <= 1}
                onClick={() => setTxnPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="px-2 font-medium text-slate-700">Page {txnPage}</span>
              <Button
                variant="secondary"
                size="xs"
                disabled={txnPage * limit >= txnTotal}
                onClick={() => setTxnPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* TAB 3: Member Claim States */}
      {activeTab === 'members' && (
        <Card padding="none" className="overflow-hidden">
          <div className="p-4 border-b border-slate-200/80 bg-slate-50/50 flex items-center justify-between">
            <div>
              <h3 className="text-xs sm:text-sm font-semibold text-slate-900">
                Member Cooldown & Unlock States
              </h3>
              <p className="text-[11px] text-slate-500">
                Track each member's claim count, last claim time, and next unlock timestamp.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={loadMemberStates}
              isLoading={membersLoading}
              leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${membersLoading ? 'animate-spin' : ''}`} />}
            >
              Reload
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Member Name</th>
                  <th className="py-3 px-4">Membership</th>
                  <th className="py-3 px-4">Wallet Balance</th>
                  <th className="py-3 px-4">Total Claims</th>
                  <th className="py-3 px-4">Total Claimed</th>
                  <th className="py-3 px-4">Last Claimed</th>
                  <th className="py-3 px-4">Next Eligible At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {membersLoading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-slate-400" />
                      Loading member claim states...
                    </td>
                  </tr>
                ) : memberStates.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No members have claimed periodic rewards yet.
                    </td>
                  </tr>
                ) : (
                  memberStates.map((st) => {
                    const isUnlocked = !st.next_eligible_at || new Date(st.next_eligible_at) <= new Date();
                    return (
                      <tr key={st.user_id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-900">{st.customer_name}</div>
                          <div className="text-[11px] text-slate-400">{st.customer_email || st.user_id}</div>
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant="purple" size="xs">
                            {st.membership_card || 'VIP PASS'}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-900">
                          ₹{(st.wallet_balance_inr || 0).toFixed(2)}
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-700">
                          {st.total_successful_claims}
                        </td>
                        <td className="py-3 px-4 font-semibold text-emerald-600">
                          ₹{(st.total_claimed_inr || 0).toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-slate-500">
                          {formatDate(st.last_successful_claim_at)}
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant={isUnlocked ? 'success' : 'warning'} size="xs">
                            {isUnlocked ? 'UNLOCKED / ELIGIBLE' : formatDate(st.next_eligible_at)}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="p-3 border-t border-slate-200/80 bg-slate-50/50 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing {memberStates.length} of {membersTotal} members
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="secondary"
                size="xs"
                disabled={membersPage <= 1}
                onClick={() => setMembersPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="px-2 font-medium text-slate-700">Page {membersPage}</span>
              <Button
                variant="secondary"
                size="xs"
                disabled={membersPage * limit >= membersTotal}
                onClick={() => setMembersPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
