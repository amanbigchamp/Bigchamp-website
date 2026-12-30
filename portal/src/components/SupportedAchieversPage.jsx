import React, { useEffect, useState } from 'react';
import {
  Trophy,
  MapPin,
  ArrowLeft,
  Loader2,
} from 'lucide-react';

const TRACK_LABELS = {
  ARMY: 'Army & Defense',
  ATHLETE: 'Sports & Athletes',
  STUDENT: 'Study & Scholars',
};

export default function SupportedAchieversPage({ onBack, showBackButton = true }) {
  const [achievers, setAchievers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trackFilter, setTrackFilter] = useState('ALL');

  useEffect(() => {
    let active = true;
    setLoading(true);
    const qs = trackFilter !== 'ALL' ? `?track=${encodeURIComponent(trackFilter)}` : '';
    fetch(`/api/v1/portal/achievers${qs}`)
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => {
        if (!active) return;
        setAchievers(Array.isArray(data?.items) ? data.items : []);
      })
      .catch(() => {
        if (active) setAchievers([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [trackFilter]);

  return (
    <div className="space-y-5">
      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/60">
        <div className="flex items-center gap-3 min-w-0">
          {showBackButton && onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to Sign In"
              className="w-9 h-9 rounded-full bg-white/80 border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-[#0A1F44] hover:bg-white transition cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-[#0A1F44] tracking-tight truncate">
              Champions We Supported
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 truncate">
              Army, Athlete &amp; Study achievers backed by Bigchamp &amp; Aapki Bari
            </p>
          </div>
        </div>

        {/* Compact Segmented Filter Pills */}
        <div className="inline-flex items-center p-1 rounded-full bg-white/80 backdrop-blur-sm border border-slate-200/80 self-start sm:self-auto shrink-0">
          {[
            { id: 'ALL', label: 'All' },
            { id: 'ARMY', label: 'Army' },
            { id: 'ATHLETE', label: 'Athletes' },
            { id: 'STUDENT', label: 'Students' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTrackFilter(t.id)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                trackFilter === t.id
                  ? 'bg-[#0A1F44] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-[#0A1F44]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin text-[#0A1F44]" /> Loading...
        </div>
      ) : achievers.length === 0 ? (
        <div className="py-16 text-center space-y-2">
          <Trophy className="w-8 h-8 text-[#FF9933] mx-auto" />
          <p className="text-base font-semibold text-[#0A1F44]">No achievers added yet</p>
          <p className="text-xs text-slate-500">
            Entries added from the Admin Portal will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {achievers.map((item) => {
            const trackLabel = TRACK_LABELS[item.track] || 'Achiever';
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-white/75 backdrop-blur-md border border-white/90 p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-2xs hover:bg-white/95 transition"
              >
                <div className="flex items-start gap-4">
                  {item.photo_url ? (
                    <img
                      src={item.photo_url}
                      alt={item.name}
                      className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-[#0A1F44]/90 text-white font-bold text-sm flex items-center justify-center shrink-0">
                      {item.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-[#0A1F44] truncate">{item.name}</h3>
                      <span className="text-[11px] font-medium text-slate-500 shrink-0">
                        {trackLabel}
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-[#138808] mt-0.5">
                      {item.achievement}
                    </p>

                    {item.story && (
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2">
                        &ldquo;{item.story}&rdquo;
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200/60 text-xs text-slate-500">
                  <span className="font-medium text-slate-700 truncate">
                    {item.support_given || 'Aapki Bari Support'}
                  </span>
                  <span className="inline-flex items-center gap-1 shrink-0">
                    <MapPin className="w-3 h-3 text-[#FF9933]" />
                    {item.location || 'India'}
                    {item.year ? ` • ${item.year}` : ''}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
