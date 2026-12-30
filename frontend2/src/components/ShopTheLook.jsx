import React from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { PRODUCTS } from '../data/quantumData';

export default function ShopTheLook({ onAddToCart, vipActive }) {
  // Show a balanced mix: Turf Runners, Stadium Stay, Physio Rehab, Scholar Stay
  const ecosystemPicks = [PRODUCTS[1], PRODUCTS[2], PRODUCTS[3], PRODUCTS[4]];

  return (
    <section className="py-16 lg:py-24 bg-white">
      <div className="max-w-[1400px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="relative h-[460px] lg:h-[640px] rounded-3xl overflow-hidden bg-[#18181f]">
            <img
              src="/images/q_look_sticky.jpg"
              alt="Complete Your Routine"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-8 sm:p-10 text-center flex flex-col items-center">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white mb-2">
                Complete Your Routine
              </h2>
              <p className="text-xs sm:text-sm text-white/80 mb-5">
                Book stays, sports physio, and match gear in one flow
              </p>
              <a
                href="#bundles"
                className="inline-flex items-center gap-2 bg-white text-[#1a1a21] text-xs font-semibold px-5 py-2.5 rounded-full hover:bg-gray-100 transition"
              >
                Build custom pack <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          {ecosystemPicks.map((item) => {
            const finalPrice = vipActive ? Math.round(item.price * 0.85) : item.price;
            return (
              <div
                key={item.id}
                className="rounded-3xl bg-[#f5f5f7] p-5 flex flex-col sm:flex-row items-center gap-6 hover:shadow-md transition"
              >
                <div className="w-full sm:w-44 h-44 rounded-2xl bg-white overflow-hidden shrink-0">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <p className="text-[10px] font-bold tracking-widest uppercase text-gray-400">
                    {item.brand}
                  </p>
                  <h3 className="font-display text-lg font-semibold text-[#1a1a21] mt-0.5">
                    {item.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    {item.specs.join(' • ')}
                  </p>
                  <p className="text-sm font-bold text-[#1a1a21] mt-2 mb-4">
                    ₹{finalPrice.toLocaleString('en-IN')}
                  </p>
                  <button
                    onClick={() => onAddToCart({ ...item, price: finalPrice })}
                    className="inline-flex items-center gap-1.5 bg-[#1a1a21] hover:bg-black text-white text-xs font-semibold px-5 py-2.5 rounded-full transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add to cart
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
