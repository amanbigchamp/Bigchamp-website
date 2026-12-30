import React, { useState } from 'react';
import { ArrowUpRight, Plus, Sparkles, Trash2, CheckCircle2 } from 'lucide-react';
import { PRODUCTS } from '../data/quantumData';

export default function BundleBuilder({ onAddBundle, products: externalProducts }) {
  const [bundleItems, setBundleItems] = useState([]);
  const sourceProducts = externalProducts && externalProducts.length > 0 ? externalProducts : PRODUCTS;

  const toggleBundleItem = (prod) => {
    if (bundleItems.find((p) => p.id === prod.id)) {
      setBundleItems((prev) => prev.filter((p) => p.id !== prod.id));
    } else if (bundleItems.length < 3) {
      setBundleItems((prev) => [...prev, prod]);
    }
  };

  const subtotal = bundleItems.reduce((acc, p) => acc + p.price, 0);
  const discountUnlocked = bundleItems.length >= 3;
  const finalTotal = discountUnlocked ? Math.round(subtotal * 0.85) : subtotal;

  return (
    <section id="bundles" className="py-16 lg:py-24 bg-white">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="font-display text-3xl lg:text-5xl font-semibold text-[#1a1a21] mb-3">
            Build Your Complete Ecosystem Plan
          </h2>
          <p className="text-sm sm:text-base text-gray-500">
            Combine Sports Gear, Athlete or Scholar Stays, and Sports Physio — pick any 3 to unlock 15% OFF your custom pack.
          </p>
        </div>

        {/* Clean Dark Ecosystem Banner (No countdown timers) */}
        <div className="relative rounded-3xl overflow-hidden bg-[#18181f] text-white p-7 sm:p-10 mb-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2.5 z-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-white/10 px-3.5 py-1.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Athletes • Army • Students • Physio
            </span>
            <h3 className="font-display text-3xl sm:text-4xl font-semibold leading-tight">
              Gear + Stays + Physio <br /> Bundle &amp; Save 15%
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3 z-10">
            {['Cricket & Track Gear', 'Clean Prep Dorms', '1-on-1 Physio'].map((pill) => (
              <span
                key={pill}
                className="text-xs font-medium px-4 py-2 rounded-full bg-white/10 border border-white/15"
              >
                {pill}
              </span>
            ))}
            <a
              href="#bundle-grid"
              className="inline-flex items-center gap-2 bg-white text-[#1a1a21] text-xs font-semibold px-5 py-3 rounded-full hover:bg-gray-100 transition"
            >
              Build below <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Split: 2/3 Ecosystem Grid (4 unique items) + 1/3 Sticky Custom Bundle Box */}
        <div id="bundle-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 grid grid-cols-2 gap-2.5 sm:gap-4">
            {sourceProducts.slice(0, 6).map((prod) => {
              const selected = bundleItems.some((p) => p.id === prod.id);
              return (
                <div
                  key={prod.id}
                  className={`rounded-2xl border p-2.5 sm:p-3.5 flex flex-col justify-between transition ${
                    selected
                      ? 'border-[#1a1a21] bg-gray-50 shadow-md'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div>
                    <div className="aspect-square rounded-xl bg-[#f5f5f7] overflow-hidden mb-2.5 sm:mb-3">
                      <img
                        src={prod.image}
                        alt={prod.title}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="hidden sm:flex flex-wrap gap-1 mb-2">
                      {(prod.specs || []).map((sp) => (
                        <span
                          key={sp}
                          className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-700"
                        >
                          {sp}
                        </span>
                      ))}
                    </div>
                    <p className="text-[10px] font-semibold tracking-wider uppercase text-gray-400">
                      {prod.brand}
                    </p>
                    <h4 className="text-sm font-semibold text-[#1a1a21] line-clamp-1">
                      {prod.title}
                    </h4>
                    <p className="text-sm font-bold text-[#1a1a21] mt-0.5 mb-3">
                      ₹{prod.price.toLocaleString('en-IN')}
                    </p>
                  </div>

                  <button
                    onClick={() => toggleBundleItem(prod)}
                    disabled={!selected && bundleItems.length >= 3}
                    className={`w-full py-2.5 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                      selected
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : bundleItems.length >= 3
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-[#1a1a21] text-white hover:bg-black'
                    }`}
                  >
                    {selected ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Added
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" /> Add to plan
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Sticky Right Sidebar */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="font-display text-xl font-semibold text-[#1a1a21] text-center">
              Your custom ecosystem
            </h3>
            <p className="text-xs text-gray-500 text-center mt-1 mb-4">
              Select any 3 items (Gear, Stay, or Physio) for 15% OFF.
            </p>

            <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden mb-5">
              <div
                className="h-full bg-[#1a1a21] transition-all duration-300"
                style={{ width: `${(bundleItems.length / 3) * 100}%` }}
              />
            </div>

            <div className="space-y-3 mb-6">
              {[0, 1, 2].map((slot) => {
                const item = bundleItems[slot];
                return item ? (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-[#f5f5f7]"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#1a1a21] truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        ₹{item.price.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <button
                      onClick={() => toggleBundleItem(item)}
                      className="p-1.5 text-gray-400 hover:text-red-500 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div
                    key={slot}
                    className="flex items-center gap-3 p-2.5 rounded-xl border border-dashed border-gray-200"
                  >
                    <div className="w-12 h-12 rounded-lg bg-gray-100" />
                    <div className="flex-1 space-y-2">
                      <div className="h-2.5 w-3/4 bg-gray-100 rounded" />
                      <div className="h-2 w-1/3 bg-gray-100 rounded" />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-gray-100 pt-4 flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-600">
                Total {discountUnlocked && <span className="text-emerald-600 font-semibold">(15% OFF)</span>}
              </span>
              <span className="font-display text-xl font-bold text-[#1a1a21]">
                ₹{finalTotal.toLocaleString('en-IN')}
              </span>
            </div>

            <button
              onClick={() => {
                if (bundleItems.length > 0) {
                  onAddBundle(bundleItems);
                  setBundleItems([]);
                }
              }}
              disabled={bundleItems.length === 0}
              className={`w-full py-3 rounded-full text-sm font-semibold flex items-center justify-center gap-2 transition ${
                bundleItems.length > 0
                  ? 'bg-[#1a1a21] text-white hover:bg-black'
                  : 'bg-gray-200 text-gray-500 cursor-not-allowed'
              }`}
            >
              <Plus className="w-4 h-4" /> Add combo to cart
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
