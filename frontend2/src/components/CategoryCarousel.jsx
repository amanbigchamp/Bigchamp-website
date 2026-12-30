import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CATEGORIES } from '../data/quantumData';

export default function CategoryCarousel() {
  const trackRef = useRef(null);

  const scrollTrack = (dir) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  return (
    <section id="categories" className="py-16 lg:py-20 bg-white">
      <div className="max-w-[1400px] mx-auto px-6">
        <h2 className="font-display text-3xl lg:text-4xl font-semibold text-center text-[#1a1a21] mb-10">
          Explore the ecosystem
        </h2>

        <div className="relative">
          <button
            onClick={() => scrollTrack(-1)}
            aria-label="Scroll left"
            className="hidden md:flex absolute -left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white shadow-lg border border-gray-100 items-center justify-center hover:scale-105 transition"
          >
            <ChevronLeft className="w-5 h-5 text-[#1a1a21]" />
          </button>

          <div
            ref={trackRef}
            className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5"
          >
            {CATEGORIES.map((cat) => (
              <a
                key={cat.id}
                href="#bundles"
                className="group relative h-[210px] sm:h-[380px] rounded-2xl overflow-hidden bg-gray-100 block"
              >
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col items-center text-center">
                  <h3 className="font-display text-xl font-semibold text-white mb-1">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-white/80 mb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {cat.subtitle}
                  </p>
                  <span className="inline-block bg-white text-[#1a1a21] text-xs font-semibold px-4 py-1.5 rounded-full opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    Shop now
                  </span>
                </div>
              </a>
            ))}
          </div>

          <button
            onClick={() => scrollTrack(1)}
            aria-label="Scroll right"
            className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white shadow-lg border border-gray-100 items-center justify-center hover:scale-105 transition"
          >
            <ChevronRight className="w-5 h-5 text-[#1a1a21]" />
          </button>
        </div>
      </div>
    </section>
  );
}
