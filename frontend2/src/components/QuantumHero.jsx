import React, { useState } from 'react';
import { ArrowUpRight, ArrowLeft, ArrowRight } from 'lucide-react';
import { HERO_SLIDES } from '../data/quantumData';

export default function QuantumHero() {
  const [idx, setIdx] = useState(0);
  const slide = HERO_SLIDES[idx];

  const next = () => setIdx((i) => (i + 1) % HERO_SLIDES.length);
  const prev = () => setIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);

  return (
    <section className="relative w-full overflow-hidden">
      <div
        className={`relative min-h-[460px] sm:min-h-[580px] lg:min-h-[650px] w-full bg-gradient-to-br ${slide.bgClass} flex items-center`}
      >
        {/* Giant Outlined Watermark behind content (Quantum signature) */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute bottom-0 left-4 sm:left-6 right-0 font-display font-extrabold text-[68px] sm:text-[155px] lg:text-[210px] leading-[0.82] tracking-tighter quantum-outline-text uppercase overflow-hidden whitespace-nowrap"
        >
          {slide.watermark}
        </div>

        <div className="max-w-[1400px] mx-auto w-full px-4 sm:px-6 lg:px-12 grid lg:grid-cols-12 gap-6 lg:gap-8 items-center relative z-10 py-8 sm:py-12">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-block text-[11px] font-semibold tracking-[0.16em] uppercase text-gray-500">
              {slide.eyebrow}
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[64px] font-semibold leading-[1.06] tracking-tight text-[#1a1a21]">
              {slide.title}
            </h1>
            <p className="text-base sm:text-lg text-[#4b4b58] max-w-md leading-relaxed">
              {slide.subtitle}
            </p>
            <div className="pt-2">
              <a
                href="#bestsellers"
                className="inline-flex items-center gap-2.5 bg-[#1a1a21] hover:bg-black text-white text-sm font-medium px-6 py-3.5 rounded-full transition shadow-sm"
              >
                {slide.cta}
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right Hero Visual */}
          <div className="lg:col-span-6 relative flex justify-end">
            <div className="w-full max-w-[580px] h-[260px] sm:h-[420px] lg:h-[520px] rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-white/60">
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
              />
            </div>
          </div>
        </div>

        {/* Bottom-right Slide Switcher (Quantum signature) */}
        <div className="absolute bottom-6 right-8 z-20 flex items-center gap-2">
          <button
            onClick={prev}
            aria-label="Previous slide"
            className="w-9 h-9 rounded-full bg-[#1a1a21]/85 hover:bg-[#1a1a21] text-white flex items-center justify-center transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            onClick={next}
            aria-label="Next slide"
            className="w-9 h-9 rounded-full bg-[#1a1a21]/85 hover:bg-[#1a1a21] text-white flex items-center justify-center transition"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
