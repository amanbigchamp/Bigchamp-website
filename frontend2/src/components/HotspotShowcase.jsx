import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { HOTSPOTS } from '../data/quantumData';

export default function HotspotShowcase() {
  const [active, setActive] = useState(HOTSPOTS[0].id);

  return (
    <section className="relative py-20 lg:py-28 bg-[#0b0b0f] text-white overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-30"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(244,63,94,0.22), transparent 60%)',
        }}
      />

      <div className="max-w-[1100px] mx-auto px-6 relative z-10 flex flex-col items-center">
        <div className="relative w-full max-w-[780px] h-[360px] sm:h-[460px] rounded-3xl overflow-hidden border border-white/10 bg-[#14141a] mb-12">
          <img
            src="/images/products/bc-sneaker-white.jpg"
            alt="Bigchamp 4-Pillar Ecosystem"
            className="w-full h-full object-cover opacity-90"
          />

          {HOTSPOTS.map((spot) => {
            const isOpen = active === spot.id;
            return (
              <div
                key={spot.id}
                style={{ left: spot.x, top: spot.y }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
              >
                <button
                  onClick={() => setActive(spot.id)}
                  aria-label={spot.title}
                  className={`w-6 h-6 rounded-full border-2 border-white flex items-center justify-center hotspot-pulse transition ${
                    isOpen ? 'bg-rose-500 scale-110' : 'bg-rose-500/80 hover:scale-110'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-white" />
                </button>

                {isOpen && (
                  <div className="hidden sm:block absolute left-1/2 -translate-x-1/2 bottom-9 w-64 rounded-2xl bg-white text-[#1a1a21] p-4 shadow-2xl border border-gray-100 text-left">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-rose-600 mb-0.5">
                      {spot.tag}
                    </p>
                    <h4 className="font-display text-sm font-bold mb-1">{spot.title}</h4>
                    <p className="text-xs text-gray-600 leading-relaxed">{spot.desc}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Mobile Active Hotspot Card (never clips off-screen) */}
        {(() => {
          const current = HOTSPOTS.find((h) => h.id === active) || HOTSPOTS[0];
          return (
            <div className="sm:hidden w-full max-w-[780px] -mt-6 mb-8 rounded-2xl bg-white text-[#1a1a21] p-4 shadow-xl border border-gray-100 text-left">
              <p className="text-[10px] font-bold uppercase tracking-wider text-rose-600 mb-0.5">
                {current.tag}
              </p>
              <h4 className="font-display text-sm font-bold mb-1">{current.title}</h4>
              <p className="text-xs text-gray-600 leading-relaxed">{current.desc}</p>
            </div>
          );
        })()}

        <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-center leading-tight mb-6">
          Athletes, Army &amp; Students <br />
          <span className="font-normal text-white/75">powered by one ecosystem</span>
        </h2>

        <a
          href="#comparison"
          className="inline-flex items-center gap-2 bg-white text-[#1a1a21] text-sm font-semibold px-6 py-3 rounded-full hover:bg-gray-100 transition"
        >
          Compare tracks <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>
    </section>
  );
}
