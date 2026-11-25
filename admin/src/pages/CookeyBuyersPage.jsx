import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import {
  Cookie,
  Trophy,
  PlayCircle,
  PauseCircle,
  Plus,
  RefreshCw,
  Search,
  Users,
  Wallet,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Coins,
  Ticket,
  ChevronRight,
  ArrowRight,
  ShieldCheck,
  Check,
} from 'lucide-react';
import cookeyAdminService from '../services/cookeyAdminService';

export default function CookeyBuyersPage() {
  const [rounds, setRounds] = useState([]);
  const [selectedRound, setSelectedRound] = useState(null);
  const [loading, setLoading] = useState(true);
  const [togglingLive, setTogglingLive] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  // Participants
  const [participants, setParticipants] = useState([]);
  const [participantTotal, setParticipantTotal] = useState(0);
  const [participantSearch, setParticipantSearch] = useState('');
  const [loadingParticipants, setLoadingParticipants] = useState(false);
  const [participantPage, setParticipantPage] = useState(1);

  // Create Round Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newRoundForm, setNewRoundForm] = useState({
    title: '',
    price_rupees: 100.0,
    description: 'Exclusive Bigchamp VIP member lucky draw token. 1 Cookey per account.',
    terms: '1. Must hold an active Bigchamp VIP Membership Card.\n2. Strictly 1 Cookey per member account.\n3. Wallet money cannot be used to purchase Cookey.\n4. Winners chosen by administration; prizes credited directly to digital wallets.',
    is_live: false,
  });

  // Winner Selection Modal
  const [winnerModalOpen, setWinnerModalOpen] = useState(false);
  const [declaringWinners, setDeclaringWinners] = useState(false);
  const [selectionMode, setSelectionMode] = useState('MANUAL'); // 'MANUAL' | 'RANDOM'
  const [randomCount, setRandomCount] = useState(1);
  const [randomPrizeRupees, setRandomPrizeRupees] = useState(500.0);
  const [manualWinnersList, setManualWinnersList] = useState([]); // [{ user_id, user_name, user_phone, user_email, token_number, prize_rupees }]
  const [modalBuyerSearch, setModalBuyerSearch] = useState('');
  const [defaultPrizeToApply, setDefaultPrizeToApply] = useState(500.0);

  const loadData = async () => {
    setLoading(true);
    setStatusMessage(null);
    try {
      const data = await cookeyAdminService.getRounds({ limit: 50 });
      const items = data.items || [];
      setRounds(items);

      // Select active live round, or first round, or keep current selection
      if (items.length > 0) {
        if (!selectedRound) {
          const liveRound = items.find((r) => r.is_live) || items[0];
          setSelectedRound(liveRound);
        } else {
          const refreshed = items.find((r) => r.id === selectedRound.id) || items[0];
          setSelectedRound(refreshed);
        }
      } else {
        setSelectedRound(null);
      }
    } catch (err) {
      console.error('Failed to load Cookey rounds:', err);
      setStatusMessage({
        type: 'error',
        text: 'Failed to load rounds: ' + (err.response?.data?.detail || err.message),
      });
    } finally {
      setLoading(false);
    }
  };

  const loadParticipants = async (roundId, search = '') => {
    if (!roundId) return;
    setLoadingParticipants(true);
    try {
      const data = await cookeyAdminService.getParticipants(roundId, {
        search: search.trim() || undefined,
        skip: (participantPage - 1) * 50,
        limit: 50,
      });
      setParticipants(data.items || []);
      setParticipantTotal(data.total || 0);
    } catch (err) {
      console.error('Failed to load participants:', err);
    } finally {
      setLoadingParticipants(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedRound?.id) {
      loadParticipants(selectedRound.id, participantSearch);
    }
  }, [selectedRound?.id, participantPage]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setParticipantPage(1);
    if (selectedRound?.id) {
      loadParticipants(selectedRound.id, participantSearch);
    }
  };

  const handleToggleLive = async (targetLive) => {
    if (!selectedRound?.id) return;
    setTogglingLive(true);
    setStatusMessage(null);
    try {
      const updated = await cookeyAdminService.toggleLive(selectedRound.id, targetLive);
      setSelectedRound(updated);
      setStatusMessage({
        type: 'success',
        text: targetLive
          ? `Round #${updated.round_number} is now LIVE! Members can purchase Cookey on port 4000.`
          : `Round #${updated.round_number} has been CLOSED. Ticket sales are stopped.`,
      });
      await loadData();
    } catch (err) {
      console.error('Failed to toggle live state:', err);
      setStatusMessage({
        type: 'error',
        text: 'Failed to update round status: ' + (err.response?.data?.detail || err.message),
      });
    } finally {
      setTogglingLive(false);
    }
  };

  const handleCreateRound = async (e) => {
    e.preventDefault();
    setCreating(true);
    setStatusMessage(null);
    try {
      const created = await cookeyAdminService.createRound(newRoundForm);
      setCreateModalOpen(false);
      setSelectedRound(created);
      setStatusMessage({
        type: 'success',
        text: `Round #${created.round_number} ("${created.title}") created successfully!`,
      });
      await loadData();
    } catch (err) {
      console.error('Failed to create round:', err);
      setStatusMessage({
        type: 'error',
        text: 'Failed to create round: ' + (err.response?.data?.detail || err.message),
      });
    } finally {
      setCreating(false);
    }
  };

  const handleOpenWinnerModal = () => {
    setSelectionMode('MANUAL');
    setModalBuyerSearch('');
    setRandomCount(1);
    setRandomPrizeRupees(500.0);
    setWinnerModalOpen(true);
  };

  const handleToggleManualWinner = (participant, defaultPrize = 500.0) => {
    const exists = manualWinnersList.some((m) => m.token_number === participant.token_number);
    if (exists) {
      setManualWinnersList(manualWinnersList.filter((m) => m.token_number !== participant.token_number));
    } else {
      setManualWinnersList([
        ...manualWinnersList,
        {
          user_id: participant.user_id,
          user_name: participant.user_name || 'Champion Athlete',
          user_phone: participant.user_phone,
          user_email: participant.user_email,
          token_number: participant.token_number,
          prize_rupees: parseFloat(defaultPrizeToApply) || defaultPrize || 500.0,
        },
      ]);
    }
  };

  const handleAddManualWinner = (participant) => {
    if (manualWinnersList.some((m) => m.token_number === participant.token_number)) {
      return;
    }
    setManualWinnersList([
      ...manualWinnersList,
      {
        user_id: participant.user_id,
        user_name: participant.user_name || 'Champion Athlete',
        user_phone: participant.user_phone,
        user_email: participant.user_email,
        token_number: participant.token_number,
        prize_rupees: parseFloat(defaultPrizeToApply) || 500.0,
      },
    ]);
  };

  const handleRemoveManualWinner = (tokenNumber) => {
    setManualWinnersList(manualWinnersList.filter((m) => m.token_number !== tokenNumber));
  };

  const handleUpdateManualPrize = (tokenNumber, prize) => {
    setManualWinnersList(
      manualWinnersList.map((m) =>
        m.token_number === tokenNumber ? { ...m, prize_rupees: parseFloat(prize) || 0 } : m
      )
    );
  };

  const handleApplyDefaultPrizeToAll = (amount) => {
    const p = parseFloat(amount) || 0;
    setDefaultPrizeToApply(p);
    setManualWinnersList(manualWinnersList.map((m) => ({ ...m, prize_rupees: p })));
  };

  const handleSelectAllParticipants = () => {
    const list = participants.map((p) => ({
      user_id: p.user_id,
      user_name: p.user_name || 'Champion Athlete',
      user_phone: p.user_phone,
      user_email: p.user_email,
      token_number: p.token_number,
      prize_rupees: parseFloat(defaultPrizeToApply) || 500.0,
    }));
    setManualWinnersList(list);
  };

  const manualTotalDisbursal = manualWinnersList.reduce(
    (sum, m) => sum + (parseFloat(m.prize_rupees) || 0),
    0
  );

  const handleDeclareWinnersSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRound?.id) return;
    setDeclaringWinners(true);
    setStatusMessage(null);

    const payload = {
      selection_mode: selectionMode,
      random_count: parseInt(randomCount, 10) || 1,
      random_prize_rupees: parseFloat(randomPrizeRupees) || 100.0,
      manual_winners: selectionMode === 'MANUAL' ? manualWinnersList : undefined,
    };

    try {
      const updated = await cookeyAdminService.declareWinners(selectedRound.id, payload);
      setWinnerModalOpen(false);
      setSelectedRound(updated);
      setStatusMessage({
        type: 'success',
        text: `Winners declared for Round #${updated.round_number}! Wallet prizes have been credited successfully.`,
      });
      await loadData();
      if (updated.id) {
        await loadParticipants(updated.id);
      }
    } catch (err) {
      console.error('Failed to declare winners:', err);
      setStatusMessage({
        type: 'error',
        text: 'Failed to declare winners: ' + (err.response?.data?.detail || err.message),
      });
    } finally {
      setDeclaringWinners(false);
    }
  };

  const round = selectedRound;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Cookey Lucky Draw &amp; Rewards
            </h1>
            {round?.status === 'LIVE' ? (
              <Badge variant="success" size="sm">
                ● ROUND #{round.round_number} LIVE
              </Badge>
            ) : round?.status === 'COMPLETED' ? (
              <Badge variant="primary" size="sm">
                🏆 WINNERS DECLARED
              </Badge>
            ) : round ? (
              <Badge variant="default" size="sm">
                {round.status}
              </Badge>
            ) : null}
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Dynamic Cookey rounds for VIP members. Sell tokens, track buyers, pick winners &amp; disburse digital wallet prizes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={loadData}
            isLoading={loading}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
          >
            Refresh
          </Button>

          <Button
            variant="brand"
            size="sm"
            onClick={() => {
              setNewRoundForm({
                title: `Weekly Golden Cookey Draw #${(rounds.length || 0) + 1}`,
                price_rupees: 100.0,
                description: 'Exclusive Bigchamp VIP member lucky draw token. 1 Cookey per account.',
                terms: '1. Must hold an active Bigchamp VIP Membership Card.\n2. Strictly 1 Cookey per member account.\n3. Wallet money cannot be used to purchase Cookey.\n4. Winners chosen by administration; prizes credited directly to digital wallets.',
                is_live: false,
              });
              setCreateModalOpen(true);
            }}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            New Cookey Round
          </Button>
        </div>
      </div>

      {/* Status Message */}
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

      {/* Round Selector Bar */}
      {rounds.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-100">
          <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">Switch Round:</span>
          {rounds.map((r) => (
            <button
              key={r.id}
              onClick={() => setSelectedRound(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                selectedRound?.id === r.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>Round #{r.round_number}</span>
              {r.is_live && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              )}
            </button>
          ))}
        </div>
      )}

      {!round ? (
        <Card padding="lg" className="text-center space-y-3">
          <Cookie className="w-10 h-10 text-amber-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No Cookey Rounds Found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Get started by creating your first Cookey lucky draw round. You can set the token price, description, and launch it live!
          </p>
          <Button
            variant="brand"
            size="sm"
            onClick={() => setCreateModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Create Round #1
          </Button>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Active Round Control Hub Card */}
          <Card padding="md" className="space-y-6 bg-white border-slate-200/80 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold bg-amber-50 text-amber-900 border border-amber-200">
                    ROUND #{round.round_number}
                  </span>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    {round.title}
                  </h2>
                  <Badge
                    variant={
                      round.status === 'LIVE'
                        ? 'success'
                        : round.status === 'COMPLETED'
                        ? 'primary'
                        : 'default'
                    }
                    size="sm"
                  >
                    {round.status}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 max-w-xl">
                  {round.description || 'Exclusive Bigchamp VIP member lucky draw token. 1 Cookey per account.'}
                </p>
              </div>

              {/* 1-Click Action Controls */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {round.status === 'LIVE' ? (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleToggleLive(false)}
                    isLoading={togglingLive}
                    leftIcon={<PauseCircle className="w-4 h-4" />}
                  >
                    Close Sales / Stop Round
                  </Button>
                ) : (
                  <Button
                    variant="brand"
                    size="sm"
                    onClick={() => handleToggleLive(true)}
                    isLoading={togglingLive}
                    leftIcon={<PlayCircle className="w-4 h-4" />}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                  >
                    Make LIVE (Start Selling)
                  </Button>
                )}

                {round.total_participants > 0 && round.status !== 'COMPLETED' && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleOpenWinnerModal}
                    leftIcon={<Trophy className="w-4 h-4 text-amber-400" />}
                    className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold"
                  >
                    Pick &amp; Declare Winners
                  </Button>
                )}
              </div>
            </div>

            {/* KPI Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                  Total Buyers
                </span>
                <div className="text-2xl font-black text-slate-900">
                  {round.total_participants || 0}
                </div>
                <p className="text-[11px] text-slate-400">1 ticket per account limit</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                  Total Revenue
                </span>
                <div className="text-2xl font-black text-emerald-600 font-mono">
                  ₹{(round.total_revenue_rupees || 0).toLocaleString()}
                </div>
                <p className="text-[11px] text-emerald-700">Direct online payment</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                  Cookie Price
                </span>
                <div className="text-2xl font-black text-amber-600 font-mono">
                  ₹{round.price_rupees?.toFixed(2)}
                </div>
                <p className="text-[11px] text-slate-400">Per token ticket</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                  Winners Selected
                </span>
                <div className="text-2xl font-black text-purple-600">
                  {round.winners?.length || 0}
                </div>
                <p className="text-[11px] text-purple-700">Prizes credited to wallet</p>
              </div>
            </div>

            {/* Winners Announcement Ribbon (if completed) */}
            {round.winners && round.winners.length > 0 && (
              <div className="p-4 rounded-xl bg-purple-50/70 border border-purple-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-purple-600" />
                    <span className="text-xs font-bold text-purple-900 uppercase tracking-wider">
                      Official Round Winners ({round.winners.length})
                    </span>
                  </div>
                  <span className="text-xs font-mono text-purple-700">
                    Total Disbursed: ₹
                    {round.winners
                      .reduce((sum, w) => sum + (w.prize_rupees || 0), 0)
                      .toFixed(2)}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1">
                  {round.winners.map((w, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg bg-white border border-purple-100 shadow-2xs space-y-1 text-xs"
                    >
                      <div className="flex justify-between items-center font-bold">
                        <span className="text-slate-900 truncate">{w.user_name}</span>
                        <span className="font-mono text-emerald-600 font-black">
                          +₹{w.prize_rupees}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-amber-700 font-bold">
                        {w.token_number}
                      </div>
                      {w.user_email && (
                        <div className="text-[11px] text-slate-400 truncate">{w.user_email}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Buyers / Participants List Section */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Round Buyers &amp; Tickets ({participantTotal})
                </h3>
                <p className="text-xs text-slate-500">
                  Verified member accounts entered into Round #{round.round_number}.
                </p>
              </div>

              {/* Search Box */}
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={participantSearch}
                    onChange={(e) => setParticipantSearch(e.target.value)}
                    placeholder="Search name, email, token..."
                    className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 bg-white"
                  />
                </div>
                <Button type="submit" variant="secondary" size="xs">
                  Filter
                </Button>
              </form>
            </div>

            {loadingParticipants ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                Loading participants...
              </div>
            ) : participants.length === 0 ? (
              <Card padding="md" className="text-center text-xs text-slate-500 space-y-1">
                <Users className="w-6 h-6 text-slate-400 mx-auto" />
                <p className="font-semibold text-slate-700">No Buyers in this Round Yet</p>
                <p className="text-slate-400">
                  Make the round LIVE to allow members to purchase Cookey tokens.
                </p>
              </Card>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-3 w-8 text-center">
                        <input
                          type="checkbox"
                          checked={participants.length > 0 && manualWinnersList.length === participants.length}
                          onChange={(e) => {
                            if (e.target.checked) handleSelectAllParticipants();
                            else setManualWinnersList([]);
                          }}
                          className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 w-3.5 h-3.5 cursor-pointer"
                          title="Select / Deselect All Buyers"
                        />
                      </th>
                      <th className="py-3 px-3">Token #</th>
                      <th className="py-3 px-3">Athlete</th>
                      <th className="py-3 px-3">Contact</th>
                      <th className="py-3 px-3">Purchased At</th>
                      <th className="py-3 px-3">Price Paid</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Prize / Winner Selection</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {participants.map((p) => {
                      const isPicked = manualWinnersList.some((m) => m.token_number === p.token_number);
                      const pickedObj = manualWinnersList.find((m) => m.token_number === p.token_number);
                      return (
                        <tr
                          key={p.id}
                          className={`transition-colors ${
                            isPicked
                              ? 'bg-amber-50/70 border-l-4 border-l-amber-500'
                              : 'hover:bg-slate-50/70'
                          }`}
                        >
                          <td className="py-2.5 px-3 text-center">
                            <input
                              type="checkbox"
                              checked={isPicked}
                              onChange={() => handleToggleManualWinner(p)}
                              className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 w-3.5 h-3.5 cursor-pointer"
                            />
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold text-amber-700">
                            {p.token_number}
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-bold text-slate-900">{p.user_name}</div>
                            <div className="text-[11px] text-slate-400">{p.user_email || '—'}</div>
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 font-mono text-[11px]">
                            {p.user_phone || '—'}
                          </td>
                          <td className="py-2.5 px-3 text-slate-500 text-[11px]">
                            {new Date(p.created_at).toLocaleString('en-IN', {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })}
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                            ₹{p.price_rupees?.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-3">
                            {p.is_winner ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                                <Trophy className="w-3 h-3 text-emerald-600" />
                                <span>WINNER (+₹{p.prize_rupees})</span>
                              </span>
                            ) : (
                              <span className="text-slate-500 font-medium text-[11px]">
                                Participating
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {isPicked ? (
                                <div className="flex items-center gap-1.5">
                                  <span className="text-slate-600 text-[11px] font-bold">Prize ₹:</span>
                                  <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={pickedObj?.prize_rupees || ''}
                                    onChange={(e) => handleUpdateManualPrize(p.token_number, e.target.value)}
                                    className="w-24 px-2 py-1 border rounded text-xs bg-white font-mono font-bold text-emerald-700 focus:ring-1 focus:ring-amber-500"
                                    placeholder="500"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveManualWinner(p.token_number)}
                                    className="text-slate-400 hover:text-rose-600 text-xs font-bold px-1.5 py-1"
                                    title="Deselect"
                                  >
                                    ✕
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleToggleManualWinner(p)}
                                  className="px-2.5 py-1 rounded-lg border border-amber-500/40 text-amber-800 hover:bg-amber-100/60 font-bold text-xs cursor-pointer transition-colors"
                                >
                                  + Select as Winner
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Action Bar for Selected Winners */}
      {manualWinnersList.length > 0 && !winnerModalOpen && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-amber-500/40 flex items-center gap-4 animate-in fade-in slide-in-from-bottom-3 max-w-xl w-[90%] sm:w-auto">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-xs sm:text-sm text-white">
                {manualWinnersList.length} {manualWinnersList.length === 1 ? 'Winner' : 'Winners'} Selected
              </div>
              <div className="text-[11px] text-slate-400">
                Total Wallet Disbursal: <strong className="text-emerald-400 font-mono font-bold">₹{manualTotalDisbursal.toFixed(2)}</strong>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <Button
              variant="brand"
              size="sm"
              onClick={() => {
                setSelectionMode('MANUAL');
                setWinnerModalOpen(true);
              }}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black cursor-pointer shadow-md text-xs"
            >
              Review &amp; Disburse Prizes
            </Button>
            <button
              type="button"
              onClick={() => setManualWinnersList([])}
              className="text-xs text-slate-400 hover:text-white px-2 py-1 underline cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* MODAL 1: Create Round Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Cookie className="w-5 h-5 text-amber-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Create New Cookey Round
                </h3>
              </div>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateRound} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">
                  Round Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newRoundForm.title}
                  onChange={(e) => setNewRoundForm({ ...newRoundForm, title: e.target.value })}
                  placeholder="e.g. Weekly Golden Cookey Draw #2"
                  className="w-full px-3 py-2 border rounded-lg text-sm bg-white text-slate-900 focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">
                  Cookey Token Price (₹ INR) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-slate-400 font-bold">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={newRoundForm.price_rupees}
                    onChange={(e) =>
                      setNewRoundForm({
                        ...newRoundForm,
                        price_rupees: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full pl-7 pr-3 py-2 border rounded-lg text-sm bg-white font-mono font-bold text-slate-900 focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  Fixed price paid per token. 1 token per member account.
                </p>
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Public Description</label>
                <textarea
                  rows={2}
                  value={newRoundForm.description}
                  onChange={(e) =>
                    setNewRoundForm({ ...newRoundForm, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg text-xs bg-white text-slate-800"
                />
              </div>

              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-[11px] space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-600" />
                  <span>Platform Operational Boundary</span>
                </div>
                <p>
                  • Only verified VIP members with active cards can purchase.
                  • Wallet balance is prohibited for purchases (direct gateway payment only).
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="is_live_checkbox"
                  checked={newRoundForm.is_live}
                  onChange={(e) =>
                    setNewRoundForm({ ...newRoundForm, is_live: e.target.checked })
                  }
                  className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 w-4 h-4"
                />
                <label htmlFor="is_live_checkbox" className="font-bold text-slate-800 cursor-pointer">
                  Launch immediately as LIVE (closes any other active round)
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setCreateModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="brand"
                  size="sm"
                  isLoading={creating}
                  leftIcon={<Plus className="w-4 h-4" />}
                >
                  Create Round
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Winner Selection & Wallet Disbursal Modal */}
      {winnerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold text-slate-900">
                  Pick Winners &amp; Disburse Prizes (Round #{round?.round_number})
                </h3>
              </div>
              <button
                onClick={() => setWinnerModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleDeclareWinnersSubmit} className="space-y-4 text-xs">
              {/* Mode Selection */}
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Selection Mode:</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectionMode('RANDOM')}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      selectionMode === 'RANDOM'
                        ? 'border-amber-500 bg-amber-50 text-slate-900 font-bold ring-1 ring-amber-500'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <div className="font-bold flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      <span>Random Lucky Draw</span>
                    </div>
                    <p className="text-[11px] text-slate-500 font-normal mt-0.5">
                      System randomly selects 1, 2, or N winners fairly.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectionMode('MANUAL')}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      selectionMode === 'MANUAL'
                        ? 'border-amber-500 bg-amber-50 text-slate-900 font-bold ring-1 ring-amber-500'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <div className="font-bold flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-amber-600" />
                      <span>Custom Athlete Pick</span>
                    </div>
                    <p className="text-[11px] text-slate-500 font-normal mt-0.5">
                      Admin specifies exact winners &amp; custom prizes.
                    </p>
                  </button>
                </div>
              </div>

              {/* Mode A: RANDOM */}
              {selectionMode === 'RANDOM' && (
                <div className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block font-semibold text-slate-700">
                        Number of Winners:
                      </label>
                      <input
                        type="number"
                        min="1"
                        max={participants.length || 1}
                        value={randomCount}
                        onChange={(e) => setRandomCount(e.target.value)}
                        className="w-full px-3 py-1.5 border rounded-lg text-sm bg-white font-bold"
                      />
                      <span className="text-[11px] text-slate-400">
                        Available buyers: {participants.length}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <label className="block font-semibold text-slate-700">
                        Prize Amount per Winner (₹):
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1.5 text-slate-400 font-bold">₹</span>
                        <input
                          type="number"
                          step="0.01"
                          min="1"
                          value={randomPrizeRupees}
                          onChange={(e) => setRandomPrizeRupees(e.target.value)}
                          className="w-full pl-7 pr-3 py-1.5 border rounded-lg text-sm bg-white font-mono font-bold text-emerald-600"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-xs">
                    <span className="text-slate-600 font-medium">Total Wallet Disbursal:</span>
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      ₹{((parseInt(randomCount, 10) || 1) * (parseFloat(randomPrizeRupees) || 0)).toFixed(2)}
                    </span>
                  </div>
                </div>
              )}

              {/* Mode B: MANUAL */}
              {selectionMode === 'MANUAL' && (
                <div className="space-y-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  {/* Top Search & Bulk Control */}
                  <div className="space-y-2 pb-3 border-b border-slate-200">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
                      <div className="relative flex-1">
                        <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                        <input
                          type="text"
                          value={modalBuyerSearch}
                          onChange={(e) => setModalBuyerSearch(e.target.value)}
                          placeholder="Search buyers by name, phone, or token..."
                          className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-500 whitespace-nowrap">Default ₹:</span>
                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={defaultPrizeToApply}
                          onChange={(e) => handleApplyDefaultPrizeToAll(e.target.value)}
                          className="w-20 px-2 py-1 text-xs border rounded bg-white font-mono font-bold text-emerald-700"
                          placeholder="500"
                        />
                        <button
                          type="button"
                          onClick={() => handleApplyDefaultPrizeToAll(defaultPrizeToApply)}
                          className="px-2 py-1 rounded bg-slate-200 hover:bg-slate-300 text-[11px] font-semibold text-slate-700 cursor-pointer"
                        >
                          Apply All
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                      <span>Click any buyer below to add or remove as winner.</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleSelectAllParticipants}
                          className="text-amber-700 hover:underline font-bold cursor-pointer"
                        >
                          Select All ({participants.length})
                        </button>
                        <span>•</span>
                        <button
                          type="button"
                          onClick={() => setManualWinnersList([])}
                          className="text-slate-500 hover:underline cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 1. Buyer Picker Grid/List */}
                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-700">
                      1. Select Buyers from this Round ({participants.length} available):
                    </label>
                    <div className="max-h-36 overflow-y-auto space-y-1 rounded-lg border border-slate-200 bg-white p-2">
                      {participants
                        .filter((p) => {
                          if (!modalBuyerSearch.trim()) return true;
                          const s = modalBuyerSearch.toLowerCase();
                          return (
                            p.token_number?.toLowerCase().includes(s) ||
                            p.user_name?.toLowerCase().includes(s) ||
                            p.user_phone?.toLowerCase().includes(s) ||
                            p.user_email?.toLowerCase().includes(s)
                          );
                        })
                        .map((p) => {
                          const isPicked = manualWinnersList.some((m) => m.token_number === p.token_number);
                          return (
                            <div
                              key={p.token_number}
                              onClick={() => handleToggleManualWinner(p)}
                              className={`p-2 rounded-lg border flex items-center justify-between text-xs cursor-pointer transition-colors ${
                                isPicked
                                  ? 'bg-amber-50 border-amber-300 text-slate-900 font-medium'
                                  : 'hover:bg-slate-50 border-slate-100 text-slate-600'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={isPicked}
                                  onChange={() => {}} // handled by parent onClick
                                  className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 w-3.5 h-3.5"
                                />
                                <span className="font-mono font-bold text-amber-700 text-[11px]">
                                  {p.token_number}
                                </span>
                                <span className="font-semibold truncate">{p.user_name}</span>
                                {p.user_phone && (
                                  <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
                                    ({p.user_phone})
                                  </span>
                                )}
                              </div>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  isPicked
                                    ? 'bg-amber-400 text-slate-950'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {isPicked ? '✓ SELECTED' : '+ SELECT'}
                              </span>
                            </div>
                          );
                        })}
                    </div>
                  </div>

                  {/* 2. Selected Winners & Custom Prize Allocation */}
                  <div className="space-y-1 pt-2">
                    <div className="flex items-center justify-between">
                      <label className="block font-semibold text-slate-700">
                        2. Set Custom Prize for Each Selected Winner ({manualWinnersList.length}):
                      </label>
                      <span className="font-mono font-bold text-emerald-700 text-xs">
                        Total: ₹{manualTotalDisbursal.toFixed(2)}
                      </span>
                    </div>

                    {manualWinnersList.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-3 bg-white rounded-lg border border-dashed border-slate-200">
                        No winners selected yet. Click any buyer above to add them and set custom prize money.
                      </p>
                    ) : (
                      <div className="space-y-1.5 max-h-44 overflow-y-auto rounded-lg border border-slate-200 bg-white p-2">
                        {manualWinnersList.map((m) => (
                          <div
                            key={m.token_number}
                            className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 truncate">{m.user_name}</div>
                              <div className="text-[10px] font-mono text-amber-700 font-bold">
                                {m.token_number}
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="text-slate-500 font-bold text-xs">₹</span>
                              <input
                                type="number"
                                step="1"
                                min="1"
                                value={m.prize_rupees}
                                onChange={(e) => handleUpdateManualPrize(m.token_number, e.target.value)}
                                className="w-24 px-2 py-1 text-xs border rounded bg-white font-mono font-bold text-emerald-600 focus:ring-1 focus:ring-amber-500"
                                placeholder="500"
                              />
                              <button
                                type="button"
                                onClick={() => handleRemoveManualWinner(m.token_number)}
                                className="text-rose-500 hover:text-rose-700 font-bold p-1 cursor-pointer"
                                title="Remove Winner"
                              >
                                ✕
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Notice */}
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <Wallet className="w-4 h-4 text-emerald-600" />
                  <span>Atomic Digital Wallet Credit</span>
                </div>
                <p>
                  Confirming this action will immediately credit each winner's digital wallet with the designated prize amount. The round will automatically be completed and published to the member storefront.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setWinnerModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="brand"
                  size="sm"
                  isLoading={declaringWinners}
                  disabled={selectionMode === 'MANUAL' && manualWinnersList.length === 0}
                  leftIcon={<Trophy className="w-4 h-4" />}
                  className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black cursor-pointer shadow-md"
                >
                  {selectionMode === 'MANUAL'
                    ? `Disburse ₹${manualTotalDisbursal.toFixed(2)} to ${manualWinnersList.length} Winner${manualWinnersList.length === 1 ? '' : 's'}`
                    : `Disburse ₹${((parseInt(randomCount, 10) || 1) * (parseFloat(randomPrizeRupees) || 0)).toFixed(2)} to Random Winners`}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
