import React from 'react';
import { ArrowUpRight, Shield } from 'lucide-react';
import { TRACK_COMPARISON } from '../data/quantumData';

export default function OfferAndComparison() {
  return (
    <>
      {/* Ecosystem Overview Dark Rounded Banner (Zero countdown timers) */}
      <section className="py-10 bg-white">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#1f1b24] via-[#17171f] to-[#122026] text-white py-16 px-6 text-center">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-white/10 px-4 py-1.5 rounded-full mb-4">
              <Shield className="w-3.5 h-3.5 text-emerald-400" /> Built for India&apos;s Next Generation
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold max-w-2xl mx-auto leading-tight mb-4">
              Gear, Clean Stays &amp; Physio Under One Roof
            </h2>
            <p className="text-sm text-white/75 mb-8 max-w-xl mx-auto">
              Whether you are chasing a state cricket selection, an NDA / Agniveer uniform, or top exam ranks — Bigchamp handles your stay, gear, and recovery.
            </p>
            <a
              href="#comparison"
              className="inline-flex items-center gap-2 bg-white text-[#1a1a21] text-xs font-semibold px-6 py-3 rounded-full hover:bg-gray-100 transition"
            >
              Explore your track <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 3-Column Community Track Comparison */}
      <section id="comparison" className="py-16 lg:py-24 bg-white">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl lg:text-5xl font-semibold text-[#1a1a21] mb-2">
              Choose your Bigchamp track
            </h2>
            <p className="text-sm text-gray-500">
              Tailored ecosystems for Athletes, Army Aspirants, and Students
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TRACK_COMPARISON.map((track) => (
              <div
                key={track.id}
                className="rounded-3xl bg-[#f5f5f7] p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3.2] rounded-2xl bg-white overflow-hidden mb-5">
                    <img
                      src={track.image}
                      alt={track.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#1a1a21]">
                    {track.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5 mb-4">{track.subtitle}</p>

                  <div className="space-y-3 text-xs border-t border-gray-200 pt-4">
                    {track.rows.map(([label, val]) => (
                      <div
                        key={label}
                        className="flex justify-between gap-3 py-1.5 border-b border-gray-200/70"
                      >
                        <span className="text-gray-500">{label}</span>
                        <span className="font-semibold text-[#1a1a21] text-right">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <a
                  href="#featured-product"
                  className="mt-6 inline-flex items-center justify-center gap-1.5 w-full py-3 rounded-full bg-white text-[#1a1a21] text-xs font-semibold border border-gray-200 hover:bg-[#1a1a21] hover:text-white transition"
                >
                  Join {track.title} <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bold Dark Marquee Strip */}
      <div className="w-full bg-[#111116] text-white py-4 overflow-hidden">
        <div className="animate-marquee flex items-center gap-12 font-display font-bold text-lg tracking-wider uppercase">
          {[...Array(2)].map((_, idx) => (
            <div key={idx} className="flex items-center gap-12 shrink-0">
              <span>ATHLETES</span>
              <span className="text-white/30">◆</span>
              <span>ARMY &amp; DEFENSE PREP</span>
              <span className="text-white/30">◆</span>
              <span>STUDENTS &amp; SCHOLARS</span>
              <span className="text-white/30">◆</span>
              <span>SPORTS PHYSIO</span>
              <span className="text-white/30">◆</span>
              <span>CLEAN DORMITORIES</span>
              <span className="text-white/30">◆</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
