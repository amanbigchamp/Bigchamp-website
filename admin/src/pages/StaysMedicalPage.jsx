import React, { useEffect, useState } from 'react';
import {
  Plus,
  Trash2,
  Edit3,
  Loader2,
  X,
  Upload,
  Stethoscope,
  BedDouble,
  CheckCircle2,
} from 'lucide-react';
import api from '../services/api';

const EMPTY_FORM = {
  title: '',
  type: 'STAY',
  price_rupees: '',
  location: '',
  image: '',
  featuresText: '',
  description: '',
  active: true,
};

export default function StaysMedicalPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadItems = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/stays-medical', {
        params: { include_inactive: true },
      });
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load Stay & Medical listings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id || item._id);
    setForm({
      title: item.title || '',
      type: item.type || 'STAY',
      price_rupees: String(item.price_rupees ?? ''),
      location: item.location || '',
      image: item.image || '',
      featuresText: Array.isArray(item.features) ? item.features.join('\n') : '',
      description: item.description || '',
      active: item.active !== false,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/upload/image', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const url = res.data?.url || res.data?.secure_url || res.data?.path || '';
      if (url) setForm((prev) => ({ ...prev, image: url }));
    } catch (err) {
      alert(err.response?.data?.detail || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        title: form.title.trim(),
        type: form.type,
        price_rupees: Number(form.price_rupees) || 0,
        location: form.location.trim(),
        image: form.image.trim(),
        features: form.featuresText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        description: form.description.trim(),
        active: Boolean(form.active),
      };

      if (editingId) {
        await api.put(`/stays-medical/${editingId}`, payload);
      } else {
        await api.post('/stays-medical', payload);
      }
      setModalOpen(false);
      await loadItems();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save listing');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item) => {
    const id = item.id || item._id;
    try {
      await api.put(`/stays-medical/${id}`, { active: !item.active });
      await loadItems();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update status');
    }
  };

  const handleDelete = async (item) => {
    const id = item.id || item._id;
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    try {
      await api.delete(`/stays-medical/${id}`);
      await loadItems();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to delete listing');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Stay &amp; Medical</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Create and manage Athlete Stays, Defense Dorms, Scholar Hostels &amp; Medical/Physio listings shown on the website.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white text-sm font-semibold transition"
        >
          <Plus className="w-4 h-4" /> Add Stay / Medical
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" /> Loading Stay &amp; Medical listings...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Stethoscope className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">No Stay &amp; Medical listings yet</h3>
          <p className="text-xs text-slate-500 mt-1 mb-5">
            Create your first Stay or Medical listing here and it will immediately appear on the website&apos;s Stay &amp; Medical page.
          </p>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Create First Listing
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {items.map((item) => {
            const isStay = item.type === 'STAY';
            return (
              <div
                key={item.id || item._id}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col shadow-xs"
              >
                <div className="h-44 bg-slate-100 relative">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      {isStay ? <BedDouble className="w-10 h-10" /> : <Stethoscope className="w-10 h-10" />}
                    </div>
                  )}
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    <span
                      className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${
                        isStay ? 'bg-sky-600 text-white' : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {item.type}
                    </span>
                  </div>
                  <button
                    onClick={() => handleToggleActive(item)}
                    className={`absolute top-3 right-3 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${
                      item.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {item.active ? 'Active' : 'Inactive'}
                  </button>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                  {item.location && (
                    <p className="text-xs text-slate-500 mt-0.5">{item.location}</p>
                  )}
                  {item.description && (
                    <p className="text-xs text-slate-600 mt-2 line-clamp-2">{item.description}</p>
                  )}
                  {Array.isArray(item.features) && item.features.length > 0 && (
                    <ul className="mt-3 space-y-1">
                      {item.features.slice(0, 3).map((f) => (
                        <li key={f} className="flex items-center gap-1.5 text-xs text-slate-600">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate">{f}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between mt-4">
                    <span className="text-lg font-bold text-slate-900">
                      ₹{Number(item.price_rupees || 0).toLocaleString('en-IN')}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEdit(item)}
                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item)}
                        className="p-2 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 relative shadow-2xl">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200"
            >
              <X className="w-4 h-4" />
            </button>

            <h2 className="text-lg font-bold text-slate-900 mb-4">
              {editingId ? 'Edit Stay / Medical Listing' : 'Add Stay / Medical Listing'}
            </h2>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. 7-Day Stadium & Academy Dorm"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Type *</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-slate-900"
                  >
                    <option value="STAY">STAY</option>
                    <option value="MEDICAL">MEDICAL</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.price_rupees}
                    onChange={(e) => setForm({ ...form, price_rupees: e.target.value })}
                    placeholder="2100"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Pune Hub"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Image URL or Upload</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="https://... or upload"
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold cursor-pointer">
                    {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    Upload
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Short details about the stay or medical service"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Features (one per line)
                </label>
                <textarea
                  rows={3}
                  value={form.featuresText}
                  onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
                  placeholder={"High-Protein Mess\nBiometric Security\n24x7 Wi-Fi"}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="accent-slate-900"
                />
                Active (visible on website)
              </label>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {editingId ? 'Save Changes' : 'Create Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
