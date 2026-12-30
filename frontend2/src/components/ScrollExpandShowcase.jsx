import React, { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useScrollProgress } from '../hooks/useScrollProgress';

/**
 * Matches Athora Quantum's scrolling-hero-media-grid (video 00:09 - 00:19):
 * 1) Staggered mixed-ratio cards glide upward & outward past the pinned center title
 * 2) A tiny center circle pops in over the title and expands into the full rounded hero banner
 */
const PARALLAX_CARDS = [
  {
    src: '/images/products/bc-look-black-runner.jpg',
    alt: 'Bigchamp Pro Track Jacket & Shorts',
    // Tall portrait, left-center
    cls: 'w-40 sm:w-52 h-56 sm:h-72',
    startX: -18,
    endX: -36,
    startY: 55,
    endY: -65,
    delay: 0.0,
  },
  {
    src: '/images/products/bc-sneaker-white.jpg',
    alt: 'Bigchamp Apex White Court Sneakers',
    // Landscape, center-right
    cls: 'w-52 sm:w-64 h-36 sm:h-44',
    startX: 16,
    endX: 34,
    startY: 68,
    endY: -48,
    delay: 0.06,
  },
  {
    src: '/images/products/bc-tee-white-back.jpg',
    alt: 'Bigchamp Signature Wing Oversized Tee',
    // Square-portrait, far-left lower
    cls: 'w-36 sm:w-48 h-44 sm:h-56',
    startX: -26,
    endX: -40,
    startY: 95,
    endY: -35,
    delay: 0.14,
  },
  {
    src: '/images/products/bc-cap-white.jpg',
    alt: 'Bigchamp Classic White Crest Cap',
    // Square, top-right
    cls: 'w-40 sm:w-52 h-44 sm:h-56',
    startX: 24,
    endX: 38,
    startY: 42,
    endY: -78,
    delay: 0.08,
  },
  {
    src: '/images/products/bc-cap-camo.jpg',
    alt: 'Bigchamp Tactical Camo Crest Cap',
    // Landscape, bottom-right
    cls: 'w-48 sm:w-60 h-36 sm:h-44',
    startX: 22,
    endX: 36,
    startY: 105,
    endY: -25,
    delay: 0.18,
  },
];

export default function ScrollExpandShowcase() {
  const containerRef = useRef(null);
  const progress = useScrollProgress(containerRef);

  // Phase 1: Staggered parallax sweep (0.0 -> 0.56)
  const phase1 = Math.min(1, progress / 0.56);
  const titleOpacity = Math.max(0, 1 - Math.max(0, (progress - 0.52) / 0.14));

  // Phase 2: Center circle-to-banner expansion (0.54 -> 0.96)
  const expand = Math.max(0, Math.min(1, (progress - 0.54) / 0.42));
  const bannerOpacity = progress > 0.50 ? Math.min(1, (progress - 0.50) / 0.08) : 0;
  // Starts as a small 70px circle (6vw) and grows to 93vw x 85vh
  const widthVw = 6 + expand * 87;
  const heightVh = 9 + expand * 76;
  const radiusPx = Math.round(999 - expand * 975); // 999px (circle) -> 24px (rounded-3xl)
  const textOpacity = Math.max(0, Math.min(1, (expand - 0.45) / 0.35));

  return (
    <section
      id="ecosystem"
      ref={containerRef}
      className="relative h-[320vh] w-full"
    >
      <div
        className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center"
        style={{
          background:
            'linear-gradient(135deg, #dff8eb 0%, #b5f0f0 42%, #7cc8ff 78%, #63a4ff 100%)',
        }}
      >
        {/* Pinned Center Title */}
        <div
          className="text-center z-10 px-4"
          style={{
            opacity: titleOpacity,
            transform: `scale(${0.95 + phase1 * 0.08})`,
          }}
        >
          <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-white/90 mb-2">
            FEATURED ECOSYSTEM
          </p>
          <h2 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold text-white tracking-tight drop-shadow-sm">
            Bigchamp Pro
          </h2>
        </div>

        {/* Staggered Parallax Cards gliding up & outward */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
          {PARALLAX_CARDS.map((card) => {
            const localP = Math.max(0, Math.min(1, (phase1 - card.delay) / (1 - card.delay)));
            const xVw = card.startX + (card.endX - card.startX) * localP;
            const yVh = card.startY + (card.endY - card.startY) * localP;
            const fadeIn = Math.min(1, localP * 3.5);
            const fadeOut = localP > 0.68 ? Math.max(0, 1 - (localP - 0.68) / 0.32) : 1;
            const opacity = fadeIn * fadeOut * (progress < 0.58 ? 1 : 0);

            return (
              <div
                key={card.alt}
                className={`absolute ${card.cls} rounded-2xl overflow-hidden shadow-2xl border border-white/40 will-change-transform`}
                style={{
                  opacity,
                  transform: `translate3d(${xVw}vw, ${yVh}vh, 0)`,
                }}
              >
                <img src={card.src} alt={card.alt} className="w-full h-full object-cover" />
              </div>
            );
          })}
        </div>

        {/* Center Circle-to-Full-Banner Reveal */}
        <div
          className="absolute z-20 overflow-hidden shadow-2xl flex items-center justify-center will-change-transform"
          style={{
            width: `${widthVw}vw`,
            height: `${heightVh}vh`,
            borderRadius: `${radiusPx}px`,
            opacity: bannerOpacity,
          }}
        >
          <img
            src="/images/products/bc-athlete-sports-bra.jpg"
            alt="Designed for Champions"
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-black/35" />
          <div
            className="relative z-10 text-center px-6 max-w-2xl"
            style={{ opacity: textOpacity }}
          >
            <h3 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-4">
              Designed for Champions. Built for Comfort.
            </h3>
            <p className="text-sm sm:text-base text-white/85 mb-6">
              Enjoy tour-grade gear, clean athlete stays, and certified physio wherever you compete.
            </p>
            <a
              href="#bundles"
              className="inline-flex items-center gap-2 bg-white text-[#1a1a21] text-sm font-semibold px-6 py-3 rounded-full hover:bg-gray-100 transition"
            >
              Explore ecosystem <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
