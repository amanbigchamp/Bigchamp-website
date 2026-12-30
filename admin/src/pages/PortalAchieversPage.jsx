import React, { useState, useEffect } from 'react';
import {
  Trophy,
  Plus,
  Pencil,
  Trash2,
  Shield,
  Dumbbell,
  GraduationCap,
  MapPin,
  Sparkles,
  Loader2,
  X,
  Upload,
  CheckCircle2,
} from 'lucide-react';
import api from '../services/api';

const EMPTY_FORM = {
  name: '',
  track: 'ARMY',
  achievement: '',
  support_given: '',
  location: '',
  year: String(new Date().getFullYear()),
  photo_url: '',
  story: '',
  featured: false,
  active: true,
};

const TRACK_BADGE = {
  ARMY: { label: 'Army & Defense', cls: 'bg-orange-50 text-orange-700 border-orange-200', icon: Shield },
  ATHLETE: { label: 'Sports & Athlete', cls: 'bg-blue-50 text-blue-700 border-blue-200', icon: Dumbbell },
  STUDENT: { label: 'Student & Study', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: GraduationCap },
};

export default function PortalAchieversPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trackFilter, setTrackFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchAchievers = async () => {
    setLoading(true);
    try {
      const params = trackFilter !== 'ALL' ? { track: trackFilter } : {};
      const res = await api.get('/portal/admin/achievers', { params });
      const data = res.data || res;
      setItems(Array.isArray(data?.items) ? data.items : []);
    } catch (e) {
      setError(e.response?.data?.detail || e.message || 'Failed to load achievers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAchievers();
  }, [trackFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      name: item.name || '',
      track: item.track || 'ATHLETE',
      achievement: item.achievement || '',
      support_given: item.support_given || '',
      location: item.location || '',
      year: item.year || String(new Date().getFullYear()),
      photo_url: item.photo_url || '',
      story: item.story || '',
      featured: Boolean(item.featured),
      active: item.active !== false,
    });
    setError('');
    setModalOpen(true);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, photo_url: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.achievement.trim()) {
      setError('Name and Achievement are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        await api.put(`/portal/admin/achievers/${editingId}`, form);
      } else {
        await api.post('/portal/admin/achievers', form);
      }
      setModalOpen(false);
      fetchAchievers();
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to save achiever');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove "${name}" from Supported Achievers?`)) return;
    try {
      await api.delete(`/portal/admin/achievers/${id}`);
      fetchAchievers();
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-orange-600">
            Aapki Bari Portal • Success Showcase
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-0.5 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-500" /> Supported Achievers ({items.length})
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Add aspirants whom Bigchamp &amp; Aapki Bari supported to achieve their goals. Published items appear live on the Aapki Bari Portal.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-semibold shadow-xs cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" /> Add Supported Achiever
        </button>
      </div>

      {/* Track Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: 'ALL', label: 'All Tracks' },
          { key: 'ARMY', label: 'Army & Defense' },
          { key: 'ATHLETE', label: 'Sports & Athletes' },
          { key: 'STUDENT', label: 'Students & Study' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTrackFilter(t.key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              trackFilter === t.key
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && !modalOpen && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin" /> Loading supported achievers...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Trophy className="w-10 h-10 text-amber-500 mx-auto mb-3 opacity-80" />
          <h3 className="text-base font-bold text-slate-900">No Supported Achievers Yet</h3>
          <p className="text-xs text-slate-500 mt-1 mb-5 max-w-md mx-auto">
            Add your first Army, Athlete, or Student achiever to showcase their success story on the Aapki Bari Portal.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Achiever
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => {
            const meta = TRACK_BADGE[item.track] || TRACK_BADGE.ATHLETE;
            const TrackIcon = meta.icon;
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between shadow-2xs hover:shadow-md transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3 min-w-0">
                      {item.photo_url ? (
                        <img
                          src={item.photo_url}
                          alt={item.name}
                          className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-slate-900 text-white font-bold text-sm flex items-center justify-center shrink-0">
                          {item.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-slate-900 truncate">{item.name}</h3>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border mt-1 ${meta.cls}`}
                        >
                          <TrackIcon className="w-3 h-3" /> {meta.label}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        item.active
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}
                    >
                      {item.active ? 'Live' : 'Hidden'}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-slate-900">{item.achievement}</p>
                  {item.support_given && (
                    <p className="text-xs font-medium text-emerald-700 mt-1 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Support: {item.support_given}</span>
                    </p>
                  )}
                  {item.story && (
                    <p className="text-xs text-slate-500 mt-2 line-clamp-3">{item.story}</p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {item.location || 'India'} {item.year ? `• ${item.year}` : ''}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 cursor-pointer"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id, item.name)}
                      className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg my-auto overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                {editingId ? 'Edit Supported Achiever' : 'Add Supported Achiever'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Aspirant Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g., Rohit Sharma"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Track *
                  </label>
                  <select
                    value={form.track}
                    onChange={(e) => setForm({ ...form, track: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-slate-900"
                  >
                    <option value="ARMY">Army &amp; Defense</option>
                    <option value="ATHLETE">Sports &amp; Athlete</option>
                    <option value="STUDENT">Student &amp; Study</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Goal Achieved / Milestone *
                </label>
                <input
                  type="text"
                  required
                  value={form.achievement}
                  onChange={(e) => setForm({ ...form, achievement: e.target.value })}
                  placeholder="e.g., NDA Selected 2026 / National 400m Gold Medalist"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Support Given by Bigchamp / Aapki Bari
                </label>
                <input
                  type="text"
                  value={form.support_given}
                  onChange={(e) => setForm({ ...form, support_given: e.target.value })}
                  placeholder="e.g., Scholarship + Training Kit + Sports Physio"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    City / State
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g., Bharatpur, Rajasthan"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Year
                  </label>
                  <input
                    type="text"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    placeholder="2026"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Photo (URL or Upload)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={form.photo_url}
                    onChange={(e) => setForm({ ...form, photo_url: e.target.value })}
                    placeholder="https://... or upload image"
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" /> Upload
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Success Story / Quote
                </label>
                <textarea
                  rows={3}
                  value={form.story}
                  onChange={(e) => setForm({ ...form, story: e.target.value })}
                  placeholder="Short journey or quote from the aspirant..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-300"
                  />
                  Show on Portal (Active)
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-300"
                  />
                  Featured Champion
                </label>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {editingId ? 'Save Changes' : 'Create Achiever'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
