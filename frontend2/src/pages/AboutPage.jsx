import React from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { TESTIMONIALS } from '../data/quantumData';

export default function AboutPage({ onNavigate }) {
  return (
    <div className="min-h-[80vh] bg-white">
      <section className="bg-[#18181f] text-white py-14 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <button
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-white mb-4 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Overview
          </button>
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-400 mb-3">
            About Bigchamp
          </span>
          <h1 className="font-display text-4xl lg:text-6xl font-semibold leading-tight max-w-3xl">
            Built for Athletes, Defense Aspirants &amp; Scholars.
          </h1>
          <p className="text-sm sm:text-base text-gray-300 mt-4 max-w-2xl leading-relaxed">
            Bigchamp brings together performance footwear &amp; apparel, clean stadium-side and academy dormitories, and certified sports physiotherapy under a single ₹100 VIP ecosystem.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate('/shop')}
              className="inline-flex items-center gap-2 bg-white text-[#1a1a21] text-xs font-semibold px-6 py-3 rounded-full hover:bg-gray-100 transition"
            >
              Explore Store <ArrowUpRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('/stays')}
              className="inline-flex items-center gap-2 bg-white/10 text-white text-xs font-semibold px-6 py-3 rounded-full hover:bg-white/20 transition"
            >
              Explore Stays &amp; Physio
            </button>
          </div>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-6 py-14">
        <h2 className="font-display text-3xl font-semibold text-[#1a1a21] mb-8">
          Community Stories
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TESTIMONIALS.map((t) => (
            <div key={t.author} className="rounded-3xl border border-gray-200 p-7 bg-[#fafafa]">
              <p className="text-sm sm:text-base text-[#1a1a21] leading-relaxed mb-6">{t.quote}</p>
              <div className="flex items-center gap-3">
                <img src={t.itemImg} alt={t.item} className="w-12 h-12 rounded-xl object-cover" />
                <div>
                  <p className="font-display text-sm font-bold text-[#1a1a21]">{t.author}</p>
                  <p className="text-xs text-gray-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
