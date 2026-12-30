import React, { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { STACK_SLIDES } from '../data/quantumData';
import { useScrollProgress } from '../hooks/useScrollProgress';

/**
 * Replicates Quantum's "Ready for sweat. Built to last" + horizontal scroll-linked slides
 */
export default function ScrollStackHorizontal() {
  const trackWrapperRef = useRef(null);
  const progress = useScrollProgress(trackWrapperRef);

  // Translate horizontally across 3 slides as user scrolls vertically through the wrapper
  const translateX = -(progress * 64); // 0% -> -64%

  return (
    <section id="stays-scroll" className="bg-white py-10">
      {/* Top Rounded Hero Banner */}
      <div className="max-w-[1400px] mx-auto px-6 mb-6">
        <div className="relative h-[420px] sm:h-[520px] rounded-3xl overflow-hidden bg-[#18181f] text-white flex items-center">
          <img
            src="/images/q_sweat_banner.jpg"
            alt="Ready for sweat"
            className="absolute inset-0 w-full h-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
          <div className="relative z-10 p-8 sm:p-14 max-w-xl">
            <h2 className="font-display text-4xl sm:text-5xl font-semibold leading-tight mb-3">
              Ready for sweat. <br /> Built to last
            </h2>
            <p className="text-sm sm:text-base text-white/80 mb-6">
              Tour-grade cricket gear, athlete dorms, and sports physio built to keep up from warm-up to recovery.
            </p>
            <a
              href="#featured-product"
              className="inline-flex items-center gap-2 bg-white text-[#1a1a21] text-xs font-semibold px-5 py-3 rounded-full hover:bg-gray-100 transition"
            >
              Shop now <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Mobile Native Horizontal Snap Carousel */}
      <div className="md:hidden flex gap-4 overflow-x-auto snap-x snap-mandatory px-4 pb-2 no-scrollbar">
        {STACK_SLIDES.map((slide) => (
          <div
            key={slide.title}
            className="relative w-[84vw] h-[360px] rounded-2xl overflow-hidden shrink-0 snap-center bg-[#111116] text-white flex items-end"
          >
            <img
              src={slide.image}
              alt={slide.title}
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
            <div className="relative z-10 p-6">
              <h3 className="font-display text-2xl font-semibold leading-tight mb-2">
                {slide.title}
              </h3>
              <p className="text-xs text-white/80 mb-4 leading-relaxed line-clamp-2">{slide.desc}</p>
              <a
                href="#bestsellers"
                className="inline-flex items-center gap-2 bg-white text-[#1a1a21] text-xs font-semibold px-4 py-2.5 rounded-full"
              >
                {slide.cta} <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Scroll-Driven Horizontal Track */}
      <div ref={trackWrapperRef} className="hidden md:block relative h-[220vh] w-full">
        <div className="sticky top-16 h-[82vh] w-full overflow-hidden flex items-center">
          <div
            className="flex gap-6 px-6 lg:px-12 will-change-transform"
            style={{
              transform: `translate3d(${translateX}%, 0, 0)`,
              width: '240vw',
            }}
          >
            {STACK_SLIDES.map((slide) => (
              <div
                key={slide.title}
                className="relative w-[82vw] md:w-[68vw] h-[68vh] rounded-3xl overflow-hidden shrink-0 bg-[#111116] text-white flex items-center"
              >
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="absolute inset-0 w-full h-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent" />
                <div className="relative z-10 p-8 sm:p-14 max-w-lg">
                  <h3 className="font-display text-3xl sm:text-5xl font-semibold leading-tight mb-3">
                    {slide.title}
                  </h3>
                  <p className="text-sm text-white/80 mb-6 leading-relaxed">{slide.desc}</p>
                  <a
                    href="#bestsellers"
                    className="inline-flex items-center gap-2 bg-white text-[#1a1a21] text-xs font-semibold px-5 py-2.5 rounded-full hover:bg-gray-100 transition"
                  >
                    {slide.cta} <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
