import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Wifi,
  Utensils,
  Activity,
  CheckCircle2,
  ShoppingBag,
  Plus,
  Minus,
  Loader2,
  Stethoscope,
  BedDouble,
} from 'lucide-react';

export default function StaysPage({ onAddToCart, onUpdateQty, cart = [], vipActive, onNavigate }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('ALL'); // ALL | STAY | MEDICAL

  useEffect(() => {
    let active = true;
    fetch('/api/v1/stays-medical')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (!active) return;
        setItems(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setItems([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (typeFilter === 'ALL') return items;
    return items.filter((it) => (it.type || 'STAY').toUpperCase() === typeFilter);
  }, [items, typeFilter]);

  return (
    <div className="min-h-[80vh] bg-white">
      <section className="bg-gradient-to-br from-[#eef6ff] via-white to-[#e9f7ef] border-b border-gray-100 py-8 lg:py-12">
        <div className="max-w-[1400px] mx-auto px-6">
          <button
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[#1a1a21] mb-3 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Overview
          </button>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-[0.16em] text-sky-700 bg-sky-50 px-3 py-1 rounded-full mb-2.5">
                Hostels • Defense Dorms • Medical &amp; Physio
              </span>
              <h1 className="font-display text-3xl lg:text-5xl font-semibold text-[#1a1a21]">
                Stay &amp; Medical
              </h1>
              <p className="text-sm sm:text-base text-gray-600 mt-1.5 max-w-2xl">
                Verified athlete &amp; scholar stays and certified medical/physio care — live from Bigchamp Admin.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {['ALL', 'STAY', 'MEDICAL'].map((t) => (
                <button
                  key={t}
                  onClick={() => setTypeFilter(t)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
                    typeFilter === t
                      ? 'bg-[#1a1a21] text-white'
                      : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {t === 'ALL' ? 'All' : t === 'STAY' ? 'Stays' : 'Medical'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            {[
              { icon: ShieldCheck, label: 'Biometric Security' },
              { icon: Utensils, label: 'High-Protein Mess' },
              { icon: Wifi, label: '24x7 Study Wi-Fi' },
              { icon: Activity, label: 'Certified Medical & Physio' },
            ].map((f) => (
              <div key={f.label} className="bg-white/85 backdrop-blur rounded-2xl p-3.5 border border-gray-100 flex items-center gap-2.5">
                <f.icon className="w-4 h-4 text-[#1a1a21]" />
                <span className="text-xs font-semibold text-[#1a1a21]">{f.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-[1400px] mx-auto px-6 py-10">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-gray-500 text-sm gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading Stay &amp; Medical listings...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-gray-200 bg-[#fafafa] p-14 text-center">
            <Stethoscope className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <h3 className="font-display text-lg font-semibold text-[#1a1a21]">
              No Stay &amp; Medical listings available yet
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Listings created in the Admin Panel under &ldquo;Stay &amp; Medical&rdquo; will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {filtered.map((item) => {
              const id = item.id || item._id;
              const basePrice = Number(item.price_rupees || 0);
              const finalPrice = vipActive ? Math.round(basePrice * 0.85) : basePrice;
              const cartItem = cart.find((c) => c.id === id);
              const qtyInCart = cartItem ? cartItem.qty : 0;
              const isStay = (item.type || 'STAY').toUpperCase() === 'STAY';

              return (
                <div
                  key={id}
                  className="rounded-3xl border border-gray-200 overflow-hidden bg-white flex flex-col sm:flex-row hover:shadow-lg transition"
                >
                  <div className="sm:w-56 h-56 sm:h-auto shrink-0 bg-gray-100 flex items-center justify-center">
                    {item.image ? (
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                    ) : isStay ? (
                      <BedDouble className="w-10 h-10 text-gray-300" />
                    ) : (
                      <Stethoscope className="w-10 h-10 text-gray-300" />
                    )}
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                            isStay ? 'bg-sky-100 text-sky-800' : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {item.type || 'STAY'}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-semibold text-[#1a1a21]">
                        {item.title}
                      </h3>
                      {item.location && (
                        <p className="text-xs text-gray-500 mt-0.5">{item.location}</p>
                      )}
                      {item.description && (
                        <p className="text-xs text-gray-600 mt-2">{item.description}</p>
                      )}
                      {Array.isArray(item.features) && item.features.length > 0 && (
                        <ul className="mt-3 space-y-1.5">
                          {item.features.map((feat) => (
                            <li key={feat} className="flex items-start gap-2 text-xs text-gray-600">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                      <div>
                        <span className="font-display text-xl font-bold text-[#1a1a21]">
                          ₹{finalPrice.toLocaleString('en-IN')}
                        </span>
                        {vipActive && finalPrice < basePrice && (
                          <span className="text-xs text-gray-400 line-through ml-2">
                            ₹{basePrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                      {qtyInCart > 0 ? (
                        <div className="inline-flex items-center gap-2 bg-[#1a1a21] text-white rounded-full px-3 py-1.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(id, qtyInCart - 1)}
                            aria-label="Decrease quantity"
                            className="w-5 h-5 rounded-full hover:bg-white/20 flex items-center justify-center transition"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold min-w-[16px] text-center">
                            {qtyInCart}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => onUpdateQty(id, qtyInCart + 1, e.currentTarget)}
                            aria-label="Increase quantity"
                            className="w-5 h-5 rounded-full hover:bg-white/20 flex items-center justify-center transition"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={(e) =>
                            onAddToCart(
                              {
                                id,
                                title: item.title,
                                brand: item.type || 'STAY',
                                price: finalPrice,
                                image: item.image || '/images/q_cat_stays.jpg',
                              },
                              e.currentTarget
                            )
                          }
                          className="inline-flex items-center gap-1.5 bg-[#1a1a21] hover:bg-black text-white text-xs font-semibold px-4 py-2.5 rounded-full transition"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" /> Book Pass
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
