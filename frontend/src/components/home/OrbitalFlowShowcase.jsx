import React, { useState, useEffect, useRef } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * OrbitalFlowShowcase
 *
 * Implements an ultra-smooth, hardware-accelerated 60fps/120fps 4-corner flow:
 * Images enter at Bottom-Right (BR) -> Ascend to Top-Right (TR) ->
 * Glide to Top-Left (TL) -> Descend to Bottom-Left (BL) ->
 * Exit at Bottom-Right (BR) and disappear.
 *
 * Performance features:
 * - 100% GPU-only transforms (translate3d) - Zero layout reflow/repaint during animation!
 * - IntersectionObserver: Automatically sleeps when scrolled out of view to eliminate scroll lag!
 * - will-change: transform, opacity for dedicated GPU compositing layer.
 * - Async decoding and lazy loading for instantaneous stutter-free rendering.
 */
export default function OrbitalFlowShowcase({
  theme = 'defense', // 'defense' | 'athlete' | 'student'
  images = [],
  className = '',
}) {
  const containerRef = useRef(null);
  const [isInView, setIsInView] = useState(false);
  const [activeSpotlight, setActiveSpotlight] = useState(null);

  // Safe fallback images
  const pool = Array.isArray(images) && images.length > 0 ? images : [];
  const total = pool.length;

  // Theme-specific configurations
  const themeStyles = {
    defense: {
      catalogLink: '/store?category=GEARS',
    },
    athlete: {
      catalogLink: '/store?category=APPAREL',
    },
    student: {
      catalogLink: '/store?category=EXCLUSIVE',
    },
  }[theme] || { catalogLink: '/store' };

  // Observe viewport intersection so animation only runs when visible
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { rootMargin: '120px 0px 120px 0px', threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Track next image index to spawn
  const nextImgRef = useRef(4 % (total || 1));
  const idGenRef = useRef(10);

  // Initial 4 cards positioned at the 4 corners so box is immediately populated
  const [activeCards, setActiveCards] = useState(() => {
    if (total === 0) return [];
    return [
      { id: 1, imgIdx: 3 % total, stage: 3 }, // Bottom-Left
      { id: 2, imgIdx: 2 % total, stage: 2 }, // Top-Left
      { id: 3, imgIdx: 1 % total, stage: 1 }, // Top-Right
      { id: 4, imgIdx: 0 % total, stage: 0 }, // Bottom-Right
    ];
  });

  // Cycle interval: brisk 750ms cadence, always continuously flows without stopping on mouse hover
  useEffect(() => {
    if (total === 0 || !isInView || activeSpotlight) return;

    const interval = setInterval(() => {
      setActiveCards((prev) => {
        // Increment all active cards' stages
        const updated = prev
          .map((card) => ({
            ...card,
            stage: card.stage + 1,
          }))
          .filter((card) => card.stage <= 4); // Remove cards that have fully exited

        // Spawn a new card entering at Bottom-Right (stage 0)
        const spawnImgIdx = nextImgRef.current;
        nextImgRef.current = (nextImgRef.current + 1) % total;
        const newId = idGenRef.current++;

        updated.push({
          id: newId,
          imgIdx: spawnImgIdx,
          stage: 0,
        });

        return updated;
      });
    }, 750);

    return () => clearInterval(interval);
  }, [total, isInView, activeSpotlight]);

  // Stage positions along the 4-corner perimeter using pure GPU translate3d
  // Base origin: top: 3.5%, left: 3.5%
  // Symmetrical layout: 3.5% padding, 44.5% card width/height, 4% center gap
  const getStageTransform = (stage) => {
    switch (stage) {
      case 0:
        // Position 0: Bottom-Right (Entry corner)
        return {
          transform: 'translate3d(108.99%, 108.99%, 0)',
          opacity: 1,
          zIndex: 20,
        };
      case 1:
        // Position 1: Top-Right
        return {
          transform: 'translate3d(108.99%, 0, 0)',
          opacity: 1,
          zIndex: 20,
        };
      case 2:
        // Position 2: Top-Left
        return {
          transform: 'translate3d(0, 0, 0)',
          opacity: 1,
          zIndex: 25,
        };
      case 3:
        // Position 3: Bottom-Left
        return {
          transform: 'translate3d(0, 108.99%, 0)',
          opacity: 1,
          zIndex: 20,
        };
      case 4:
        // Position 4: Exiting at Bottom-Right (smoothly fades out and disappears)
        return {
          transform: 'translate3d(115%, 115%, 0) scale(0.85)',
          opacity: 0,
          zIndex: 10,
          pointerEvents: 'none',
        };
      default:
        return {
          transform: 'translate3d(115%, 115%, 0) scale(0.8)',
          opacity: 0,
          zIndex: 5,
          pointerEvents: 'none',
        };
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-[500px] sm:h-[540px] lg:h-[560px] rounded-3xl overflow-hidden bg-gradient-to-br from-white via-[#fcfbf9] to-[#f7f5ef] border border-[#e2e8f0] shadow-[0_20px_50px_rgba(42,76,91,0.06)] select-none ${className}`}
      style={{ contain: 'layout paint' }}
    >
      {/* Keyframe for subtle initial spawn bloom using pure GPU transforms */}
      <style>{`
        @keyframes cardSpawnBloom {
          0% {
            opacity: 0;
            transform: translate3d(115%, 115%, 0) scale(0.88);
          }
          100% {
            opacity: 1;
            transform: translate3d(108.99%, 108.99%, 0) scale(1);
          }
        }
        .animate-spawn-bloom {
          animation: cardSpawnBloom 0.35s cubic-bezier(0.2, 0.85, 0.3, 1) forwards;
        }
      `}</style>

      {/* Subtle ambient lighting glows (GPU-isolated so they don't redraw during scroll) */}
      <div
        className="absolute top-0 right-0 w-80 h-80 bg-emerald-100/20 rounded-full blur-3xl pointer-events-none"
        style={{ transform: 'translate3d(0, 0, 0)' }}
      />
      <div
        className="absolute bottom-0 left-0 w-80 h-80 bg-sky-100/20 rounded-full blur-3xl pointer-events-none"
        style={{ transform: 'translate3d(0, 0, 0)' }}
      />

      {/* ── Active Flow Cards Moving Along the 4 Corners (Pure Photo Cards - Zero Text Overlay) ── */}
      {activeCards.map((card) => {
        const item = pool[card.imgIdx];
        if (!item) return null;

        const isNewSpawn = card.stage === 0;

        return (
          <div
            key={card.id}
            className={`absolute cursor-pointer will-change-transform will-change-opacity ${
              isNewSpawn ? 'animate-spawn-bloom' : ''
            }`}
            style={{
              top: '3.5%',
              left: '3.5%',
              width: '44.5%',
              height: '44.5%',
              maxWidth: '330px',
              maxHeight: '230px',
              transition: isNewSpawn
                ? 'none'
                : 'transform 580ms cubic-bezier(0.2, 0.85, 0.3, 1), opacity 580ms cubic-bezier(0.2, 0.85, 0.3, 1)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transformStyle: 'preserve-3d',
              ...getStageTransform(card.stage),
            }}
            onClick={() => setActiveSpotlight(item)}
            title={item.title || 'Click to view photo'}
          >
            {/* Pure Uncluttered High-Resolution Photo Card */}
            <div className="w-full h-full rounded-2xl overflow-hidden border-2 border-white/95 bg-slate-900 shadow-[0_14px_32px_rgba(24,56,78,0.14)] hover:shadow-2xl hover:scale-105 transition-all duration-300 relative group">
              <img
                src={item.src}
                alt={item.title || 'Perspective'}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                onError={(e) => {
                  e.currentTarget.src = '/assets/logo.png';
                }}
              />
            </div>
          </div>
        );
      })}

      {/* ── Interactive Spotlight Modal (When any card is clicked) ── */}
      {activeSpotlight && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setActiveSpotlight(null)}
        >
          <div
            className="relative w-full max-w-xl rounded-3xl overflow-hidden bg-white border border-[#dedfd6] shadow-2xl p-6 sm:p-8 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setActiveSpotlight(null)}
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-[#18384e] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Image Frame */}
            <div className="relative w-full h-[260px] sm:h-[300px] rounded-2xl overflow-hidden border border-[#dedfd6] shadow-inner bg-slate-900">
              <img
                src={activeSpotlight.src}
                alt={activeSpotlight.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center"
              />
            </div>

            {/* Modal Details */}
            <div className="space-y-1.5">
              <h3 className="text-xl sm:text-2xl font-black text-[#18384e] font-display uppercase tracking-tight">
                {activeSpotlight.title}
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-[#94583e] font-mono">
                {activeSpotlight.subtitle}
              </p>
              <p className="text-sm text-[#5b7282] leading-relaxed pt-1">
                {activeSpotlight.desc || activeSpotlight.subtitle}
              </p>
            </div>

            {/* Action CTAs */}
            <div className="flex items-center justify-between pt-3 border-t border-[#dedfd6]">
              <Link
                to={themeStyles.catalogLink || '/store'}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#18384e] hover:bg-[#254d68] text-white text-xs font-bold uppercase tracking-wider transition-colors"
                onClick={() => setActiveSpotlight(null)}
              >
                <span>Explore Catalog</span>
                <ArrowRight className="w-4 h-4 text-amber-300" />
              </Link>
              <button
                type="button"
                onClick={() => setActiveSpotlight(null)}
                className="px-4 py-2 text-xs font-semibold text-[#5b7282] hover:text-[#18384e] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
