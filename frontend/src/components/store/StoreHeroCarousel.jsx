import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export const STORE_BANNERS = [
  {
    id: 'cricket',
    image: '/assets/banners/banner_cricket.jpg',
    badge: 'CHAMPIONSHIP SERIES',
    badgeColor: 'bg-[#f1e5dc] text-[#94583e] border-[#e8d6ca]',
    titlePrefix: 'ENGLISH WILLOW.',
    titleHighlight: 'MATCH GRADE.',
    description:
      'Certified Grade 1 English Willow bats tested for tournament punch and sweet-spot balance. Complete with official four-piece leather balls and professional batting armor.',
    category: 'GEARS',
    ctaPrimary: 'Shop Cricket Gear',
    ctaSecondary: 'Browse All Gear',
    perks: ['Grade 1 English Willow', 'Official Match Balls', 'Coach-Approved Balance'],
    linkPath: '/catalogue?category=GEARS',
  },
  {
    id: 'shoes',
    image: '/assets/banners/banner_shoes.jpg',
    badge: 'PRO VELOCITY 2026',
    badgeColor: 'bg-[#e0f2fe] text-[#0369a1] border-[#bae6fd]',
    titlePrefix: 'KINETIC SPRINT &',
    titleHighlight: 'TRACK SPIKES.',
    description:
      'Engineered with carbon-infused traction plates and reinforced heel counters for explosive acceleration on track, turf, and championship field.',
    category: 'APPAREL',
    ctaPrimary: 'Explore Athletic Shoes',
    ctaSecondary: 'Browse Footwear',
    perks: ['Traction Grip Spikes', 'Featherlight FlyMesh', 'Shock Absorption Plates'],
    linkPath: '/catalogue?category=APPAREL',
  },
  {
    id: 'apparel',
    image: '/assets/banners/banner_apparel.jpg',
    badge: 'ALL-WEATHER PERFORMANCE',
    badgeColor: 'bg-[#ede9fe] text-[#6d28d9] border-[#ddd6fe]',
    titlePrefix: 'DRYFIT ATHLETIC',
    titleHighlight: 'STADIUM WEAR.',
    description:
      'Breathable, moisture-wicking team jerseys, ergonomic compression base layers, and wind-shielding training tracksuits built for extreme stamina drills.',
    category: 'APPAREL',
    ctaPrimary: 'Shop Performance Wear',
    ctaSecondary: 'Browse Apparel',
    perks: ['Breathable DryFit Knit', 'Anti-Chafe Flatlock Seams', 'Thermal Wind-Shielding'],
    linkPath: '/catalogue?category=APPAREL',
  },
  {
    id: 'fitness',
    image: '/assets/banners/banner_fitness.jpg',
    badge: 'STRENGTH & CONDITIONING',
    badgeColor: 'bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]',
    titlePrefix: 'ATHLETE RECOVERY &',
    titleHighlight: 'FITNESS ARSENAL.',
    description:
      'Cast iron hexagonal dumbbells, high-density textured recovery mats, and steel bearing speed ropes designed to push your athletic conditioning to the max.',
    category: 'FITNESS',
    ctaPrimary: 'Shop Gym Gear',
    ctaSecondary: 'Browse Fitness',
    perks: ['Hex Cast Iron Dumbbells', 'High-Density Non-Slip Mat', 'Bearing Speed Ropes'],
    linkPath: '/catalogue?category=FITNESS',
  },
];

export function StoreHeroCarousel({ onSelectCategory }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const timerRef = useRef(null);

  const totalSlides = STORE_BANNERS.length;

  const nextSlide = useCallback(() => {
    setCurrentIdx((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentIdx((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  // Auto-rotation every 5 seconds (paused on hover)
  useEffect(() => {
    if (isPaused) return;
    timerRef.current = setInterval(() => {
      nextSlide();
    }, 5000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [nextSlide, isPaused, currentIdx]);

  // Touch swipe support for mobile
  const handleTouchStart = (e) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > 50) {
      nextSlide();
    } else if (distance < -50) {
      prevSlide();
    }
    setTouchStart(0);
    setTouchEnd(0);
  };

  const activeBanner = STORE_BANNERS[currentIdx];

  const handleCtaClick = (category, linkPath) => {
    if (onSelectCategory) {
      onSelectCategory(category);
    }
  };

  return (
    <section className="relative w-full pt-24 sm:pt-28 pb-8 sm:pb-12 bg-[#f7f5ef] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Light Theme Hero Card Container */}
        <div
          className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-white/98 via-white/95 to-[#f7f5ef]/90 border border-[#dde5e4] shadow-[0_20px_60px_rgba(42,76,91,0.08)] p-6 sm:p-8 lg:p-12 select-none group"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Subtle Ambient Decorative Backing */}
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#94583e]/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#18384e]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* ── Left Column: Editorial Content & CTAs (7 cols) ── */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-5 sm:space-y-6">
              {/* Category Badge & Season Tag */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <span
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider border shadow-xs ${activeBanner.badgeColor}`}
                >
                  {activeBanner.badge}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-[#5b7282] font-mono tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-[#94583e]" />
                  <span>Season 2026 &bull; Verified Grade</span>
                </span>
              </div>

              {/* Bold Athletic Typography (Light Theme Navy & Terracotta) */}
              <div className="space-y-2">
                <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-black text-[#18384e] tracking-tight font-display leading-[1.08] uppercase">
                  <span className="block">{activeBanner.titlePrefix}</span>
                  <span className="block text-[#94583e]">
                    {activeBanner.titleHighlight}
                  </span>
                </h1>
                <p className="text-sm sm:text-base text-[#5b7282] leading-relaxed max-w-xl font-sans pt-1">
                  {activeBanner.description}
                </p>
              </div>

              {/* Perks Strip: Frosted Light Badges */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-1">
                {activeBanner.perks.map((perk, i) => (
                  <div
                    key={i}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#18384e] bg-[#f7f5ef] px-3 py-1.5 rounded-xl border border-[#dedfd6] shadow-2xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#94583e] shrink-0" />
                    <span>{perk}</span>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <Link
                  to={activeBanner.linkPath}
                  onClick={() => handleCtaClick(activeBanner.category, activeBanner.linkPath)}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#18384e] hover:bg-[#254d68] text-white font-bold text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-[#18384e]/20 transition-all hover:scale-102 active:scale-98 cursor-pointer w-full sm:w-auto"
                >
                  <ShoppingBag className="w-4 h-4 text-amber-300" />
                  <span>{activeBanner.ctaPrimary}</span>
                </Link>

                <a
                  href="#shop-storefront"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-[#f7f5ef] text-[#18384e] font-semibold text-xs sm:text-sm uppercase tracking-wider border border-[#dedfd6] shadow-2xs transition-all hover:scale-102 active:scale-98 cursor-pointer w-full sm:w-auto"
                >
                  <span>{activeBanner.ctaSecondary}</span>
                  <ArrowRight className="w-4 h-4 text-[#94583e]" />
                </a>
              </div>

              {/* Bottom Strip: Segmented Progress Bars & Inventory Status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#dedfd6]/80">
                {/* 4 Interactive Progress Segments */}
                <div className="flex items-center gap-2 sm:gap-3 flex-1 max-w-xs">
                  {STORE_BANNERS.map((banner, idx) => {
                    const isActive = idx === currentIdx;
                    return (
                      <button
                        key={banner.id}
                        onClick={() => setCurrentIdx(idx)}
                        className="relative flex-1 h-2 rounded-full bg-[#e2e8f0] hover:bg-[#cbd5e1] overflow-hidden transition-colors cursor-pointer group/bar"
                        aria-label={`Go to slide ${idx + 1}`}
                      >
                        {isActive ? (
                          <div
                            className="h-full bg-gradient-to-r from-[#18384e] via-[#315b70] to-[#94583e] rounded-full transition-all duration-300"
                            style={{ width: '100%' }}
                          />
                        ) : (
                          <div className="h-full w-0 group-hover/bar:w-full bg-[#18384e]/30 transition-all duration-200" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Delivery & Authentication Trust Badge */}
                <div className="flex items-center gap-2 text-xs font-mono text-[#5b7282]">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <span>Official Gear &bull; Pan-India Fast Delivery</span>
                </div>
              </div>
            </div>

            {/* ── Right Column: Framed Media Showcase (5 cols) ── */}
            <div className="lg:col-span-5 relative">
              <div className="relative h-[320px] sm:h-[400px] lg:h-[460px] w-full rounded-2xl overflow-hidden border border-[#dedfd6] shadow-md bg-[#f7f5ef] group/media">
                {STORE_BANNERS.map((banner, idx) => {
                  const isActive = idx === currentIdx;
                  return (
                    <div
                      key={banner.id}
                      className={`absolute inset-0 w-full h-full transition-opacity duration-700 ease-in-out ${
                        isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                      }`}
                    >
                      <img
                        src={banner.image}
                        alt={banner.titlePrefix}
                        className={`w-full h-full object-cover object-center transition-transform duration-[7000ms] ease-out ${
                          isActive ? 'scale-105' : 'scale-100'
                        }`}
                      />

                      {/* Gentle Vignette for contrast on controls */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10" />

                      {/* Slide Index Pill */}
                      <div className="absolute top-4 right-4 z-20">
                        <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[#18384e] text-xs font-mono font-bold border border-white/60 shadow-xs">
                          0{idx + 1} / 0{totalSlides}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {/* Left Arrow Button */}
                <button
                  type="button"
                  onClick={prevSlide}
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#18384e] backdrop-blur-md border border-[#dedfd6] shadow-md flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer"
                  aria-label="Previous Slide"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                {/* Right Arrow Button */}
                <button
                  type="button"
                  onClick={nextSlide}
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#18384e] backdrop-blur-md border border-[#dedfd6] shadow-md flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer"
                  aria-label="Next Slide"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default StoreHeroCarousel;
