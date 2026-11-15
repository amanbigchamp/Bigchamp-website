import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Building2, Search, RefreshCw, Plus, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { get, patch, post } from '../services/api';

export default function PartnersPage() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [settleModalOpen, setSettleModalOpen] = useState(false);
  const [commModalOpen, setCommModalOpen] = useState(false);

  // Status form
  const [targetStatus, setTargetStatus] = useState('ACTIVE');
  const [customCommRate, setCustomCommRate] = useState('');
  const [statusNotes, setStatusNotes] = useState('');

  // Settlement form
  const [settleAmount, setSettleAmount] = useState('');
  const [settleRef, setSettleRef] = useState('');
  const [settleNotes, setSettleNotes] = useState('');

  // Manual Commission form
  const [bookingAmount, setBookingAmount] = useState('');
  const [bookingSourceId, setBookingSourceId] = useState('');
  const [bookingType, setBookingType] = useState('BOOKING');

  const [actionLoading, setActionLoading] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  const fetchPartners = async () => {
    setLoading(true);
    try {
      let url = '/partners/admin/list?limit=100';
      if (statusFilter) url += `&status_filter=${statusFilter}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      const res = await get(url);
      setPartners(res?.items || []);
    } catch (err) {
      console.error('Failed to load partners', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartners();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchPartners();
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedPartner) return;
    setActionLoading(true);
    try {
      await patch(`/partners/admin/${selectedPartner.id}/status`, {
        status: targetStatus,
        commission_rate_percent: customCommRate ? parseFloat(customCommRate) : null,
        notes: statusNotes || undefined,
      });
      setFeedbackMsg({ type: 'success', text: `Partner status updated to ${targetStatus}` });
      setStatusModalOpen(false);
      fetchPartners();
    } catch (err) {
      setFeedbackMsg({ type: 'error', text: err?.response?.data?.detail || 'Failed to update partner status' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleExecuteSettlement = async (e) => {
    e.preventDefault();
    if (!selectedPartner) return;
    setActionLoading(true);
    try {
      const amtPaise = Math.round(parseFloat(settleAmount) * 100);
      await post(`/partners/admin/${selectedPartner.id}/settle`, {
        settlement_amount_paise: amtPaise,
        payout_reference: settleRef || undefined,
        notes: settleNotes || undefined,
      });
      setFeedbackMsg({ type: 'success', text: `Settlement of ₹${settleAmount} recorded successfully!` });
      setSettleModalOpen(false);
      fetchPartners();
    } catch (err) {
      setFeedbackMsg({ type: 'error', text: err?.response?.data?.detail || 'Settlement failed' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRecordCommission = async (e) => {
    e.preventDefault();
    if (!selectedPartner) return;
    setActionLoading(true);
    try {
      const amtPaise = Math.round(parseFloat(bookingAmount) * 100);
      await post(
        `/partners/admin/${selectedPartner.id}/commission?gross_amount_paise=${amtPaise}&source_id=${encodeURIComponent(bookingSourceId)}&source_type=${bookingType}`,
        {}
      );
      setFeedbackMsg({ type: 'success', text: `Commission of eligible booking credited to partner!` });
      setCommModalOpen(false);
      fetchPartners();
    } catch (err) {
      setFeedbackMsg({ type: 'error', text: err?.response?.data?.detail || 'Failed to record commission' });
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ACTIVE':
        return <Badge variant="success">Active</Badge>;
      case 'PENDING':
        return <Badge variant="warning">Pending Review</Badge>;
      case 'REJECTED':
        return <Badge variant="danger">Rejected</Badge>;
      case 'SUSPENDED':
        return <Badge variant="default">Suspended</Badge>;
      default:
        return <Badge variant="default">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Building2 className="w-6 h-6 text-amber-400" />
            <span>Partners &amp; Facilities</span>
          </h1>
          <p className="text-slate-400 text-sm mt-0.5">
            Manage partner sports hostels, dormitories, physio clinics, commissions, and payouts.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={fetchPartners}
            disabled={loading}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
          >
            Refresh
          </Button>
        </div>
      </div>

      {feedbackMsg && (
        <div
          className={`p-3.5 rounded-lg border text-xs font-medium flex justify-between items-center ${
            feedbackMsg.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-300'
          }`}
        >
          <span>{feedbackMsg.text}</span>
          <button onClick={() => setFeedbackMsg(null)} className="text-slate-400 hover:text-white ml-4">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <Card className="p-4 border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-col md:flex-row gap-3 justify-between items-center">
          <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
            {['', 'PENDING', 'ACTIVE', 'REJECTED', 'SUSPENDED'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                }`}
              >
                {st === '' ? 'All Partners' : st}
              </button>
            ))}
          </div>

          <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full md:w-auto">
            <div className="relative w-full md:w-64">
              <input
                type="text"
                placeholder="Search by name, city, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            </div>
            <Button type="submit" size="sm" variant="secondary">
              Search
            </Button>
          </form>
        </div>
      </Card>

      {/* Partners Table */}
      <Card className="overflow-hidden border border-slate-200/80 bg-white p-0 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Business Name</th>
                <th className="px-5 py-3">Type &amp; Location</th>
                <th className="px-5 py-3">Contact</th>
                <th className="px-5 py-3">Commission</th>
                <th className="px-5 py-3">Pending Payout</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-slate-400">
                    Loading partner directory...
                  </td>
                </tr>
              ) : partners.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-slate-400">
                    <Building2 className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                    <p className="text-sm font-medium text-slate-300">No partners found</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {statusFilter ? `No partners with status "${statusFilter}"` : 'Partner registrations will appear here.'}
                    </p>
                  </td>
                </tr>
              ) : (
                partners.map((p) => {
                  const pendingRupees = (p.pending_payout_paise || 0) / 100;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3.5 font-medium text-slate-900">
                        {p.business_name}
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">{p.id}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-medium text-slate-800">{p.business_type}</span>
                        <div className="text-[11px] text-slate-500">
                          {p.city}, {p.state}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="text-slate-800 font-medium">{p.contact_person}</div>
                        <div className="text-[11px] text-slate-500">{p.email}</div>
                        <div className="text-[11px] text-slate-400">{p.phone}</div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-slate-700">
                        {p.commission_rate_percent !== undefined ? `${p.commission_rate_percent}%` : 'Standard'}
                      </td>
                      <td className="px-5 py-3.5 font-medium">
                        <span className="text-slate-900 font-mono font-bold">₹{pendingRupees.toFixed(2)}</span>
                        <div className="text-[10px] text-slate-500">
                          Settled: ₹{((p.total_settled_paise || 0) / 100).toFixed(2)}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">{getStatusBadge(p.status)}</td>
                      <td className="px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedPartner(p);
                            setTargetStatus(p.status || 'ACTIVE');
                            setCustomCommRate(p.commission_rate_percent || '');
                            setStatusModalOpen(true);
                          }}
                        >
                          Status
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setSelectedPartner(p);
                            setSettleAmount(pendingRupees > 0 ? pendingRupees.toString() : '');
                            setSettleModalOpen(true);
                          }}
                        >
                          Settle
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setSelectedPartner(p);
                            setBookingAmount('');
                            setBookingSourceId('');
                            setCommModalOpen(true);
                          }}
                        >
                          + Comm
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modals with Clean Light SaaS Theme */}
      {statusModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white p-6 rounded-xl max-w-md w-full border border-slate-200 space-y-4 shadow-xl">
            <h3 className="font-semibold text-base text-slate-900">Update Partner Status</h3>
            <p className="text-xs text-slate-500">
              Change verification status or override commission percentage for{' '}
              <strong className="text-slate-900">{selectedPartner?.business_name}</strong>.
            </p>
            <form onSubmit={handleUpdateStatus} className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
                <select
                  value={targetStatus}
                  onChange={(e) => setTargetStatus(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-amber-500"
                >
                  <option value="ACTIVE">ACTIVE (Approved & Live)</option>
                  <option value="PENDING">PENDING (Review Needed)</option>
                  <option value="REJECTED">REJECTED (Declined)</option>
                  <option value="SUSPENDED">SUSPENDED (Temporarily Blocked)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Custom Commission Rate (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="Leave empty for category default"
                  value={customCommRate}
                  onChange={(e) => setCustomCommRate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Review Notes</label>
                <textarea
                  rows="2"
                  placeholder="Optional review reason or notes..."
                  value={statusNotes}
                  onChange={(e) => setStatusNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setStatusModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" isLoading={actionLoading}>
                  Save Status
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {settleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white p-6 rounded-xl max-w-md w-full border border-slate-200 space-y-4 shadow-xl">
            <h3 className="font-semibold text-base text-slate-900">Execute Partner Settlement</h3>
            <p className="text-xs text-slate-500">
              Record bank transfer or UPI payout for{' '}
              <strong className="text-slate-900">{selectedPartner?.business_name}</strong>.
            </p>
            <form onSubmit={handleExecuteSettlement} className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Settlement Amount (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 1500"
                  value={settleAmount}
                  onChange={(e) => setSettleAmount(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Bank Reference / UTR Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. UTR12345678"
                  value={settleRef}
                  onChange={(e) => setSettleRef(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Settlement Notes</label>
                <textarea
                  rows="2"
                  placeholder="Transaction details..."
                  value={settleNotes}
                  onChange={(e) => setSettleNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setSettleModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" isLoading={actionLoading}>
                  Record Settlement
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {commModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white p-6 rounded-xl max-w-md w-full border border-slate-200 space-y-4 shadow-xl">
            <h3 className="font-semibold text-base text-slate-900">Manual Commission Credit</h3>
            <p className="text-xs text-slate-500">
              Credit booking commission for{' '}
              <strong className="text-slate-900">{selectedPartner?.business_name}</strong>.
            </p>
            <form onSubmit={handleRecordCommission} className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Booking Value (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 500"
                  value={bookingAmount}
                  onChange={(e) => setBookingAmount(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Booking Reference / Source ID *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BK-2026-001"
                  value={bookingSourceId}
                  onChange={(e) => setBookingSourceId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Booking Type</label>
                <select
                  value={bookingType}
                  onChange={(e) => setBookingType(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-amber-500"
                >
                  <option value="BOOKING">Dormitory / Bed Booking</option>
                  <option value="PHYSIO">Physiotherapy Session</option>
                  <option value="MEMBERSHIP_PRIVILEGE">Card Check-in Privilege</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setCommModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" isLoading={actionLoading}>
                  Credit Commission
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
