import React, { useEffect, useRef } from 'react';

function bezierPoint(t, p0, p1, p2) {
  const u = 1 - t;
  return u * u * p0 + 2 * u * t * p1 + t * t * p2;
}

function bezierTangent(t, p0, p1, p2) {
  return 2 * (1 - t) * (p1 - p0) + 2 * t * (p2 - p1);
}

// Smooth, natural flight easing: gentle launch, graceful glide, crisp landing
function easeFlight(t) {
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const TRAIL_OFFSETS = [0.04, 0.08, 0.12, 0.16, 0.2];

function PaperPlaneFlight({ flight, onLand }) {
  const planeRef = useRef(null);
  const trailRefs = useRef([]);
  const onLandRef = useRef(onLand);
  onLandRef.current = onLand;

  useEffect(() => {
    const duration = 1050;
    const startTime = performance.now();
    const { startX, startY, endX, endY } = flight;

    // Graceful high arc toward the cart
    const ctrlX = (startX + endX) / 2 - Math.min(160, Math.abs(endX - startX) * 0.28);
    const ctrlY = Math.min(startY, endY) - 160;

    let rafId;
    const tick = (now) => {
      const rawT = Math.min(1, (now - startTime) / duration);
      const t = easeFlight(rawT);

      const x = bezierPoint(t, startX, ctrlX, endX);
      const y = bezierPoint(t, startY, ctrlY, endY);
      const dx = bezierTangent(t, startX, ctrlX, endX);
      const dy = bezierTangent(t, startY, ctrlY, endY);
      const angle = Math.atan2(dy, dx) * (180 / Math.PI);

      // Smooth swell mid-flight, taper as it lands in cart
      const scale =
        rawT < 0.45
          ? 0.9 + (rawT / 0.45) * 0.4
          : 1.3 - ((rawT - 0.45) / 0.55) * 0.65;
      const opacity = rawT > 0.9 ? Math.max(0, (1 - rawT) / 0.1) : 1;

      if (planeRef.current) {
        planeRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${angle}deg) scale(${scale})`;
        planeRef.current.style.opacity = String(opacity);
      }

      for (let i = 0; i < TRAIL_OFFSETS.length; i++) {
        const dot = trailRefs.current[i];
        if (!dot) continue;
        const tt = Math.max(0, t - TRAIL_OFFSETS[i]);
        const tx = bezierPoint(tt, startX, ctrlX, endX);
        const ty = bezierPoint(tt, startY, ctrlY, endY);
        const dotOpacity =
          rawT < 0.08
            ? (rawT / 0.08) * (0.5 - i * 0.09)
            : Math.max(0, (0.5 - i * 0.09) * (1 - rawT * 0.75));
        dot.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%)`;
        dot.style.opacity = String(dotOpacity);
      }

      if (rawT < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        onLandRef.current(flight.id);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [flight]);

  return (
    <>
      {TRAIL_OFFSETS.map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            trailRefs.current[i] = el;
          }}
          className="fixed left-0 top-0 pointer-events-none rounded-full bg-emerald-500 will-change-transform"
          style={{
            width: Math.max(3, 8 - i * 1.1),
            height: Math.max(3, 8 - i * 1.1),
            opacity: 0,
            transform: `translate3d(${flight.startX}px, ${flight.startY}px, 0) translate(-50%, -50%)`,
          }}
        />
      ))}

      <div
        ref={planeRef}
        className="fixed left-0 top-0 pointer-events-none will-change-transform"
        style={{
          opacity: 1,
          transform: `translate3d(${flight.startX}px, ${flight.startY}px, 0) translate(-50%, -50%) scale(0.9)`,
          filter: 'drop-shadow(0 8px 14px rgba(26, 26, 33, 0.25))',
        }}
      >
        <svg
          width="34"
          height="34"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M3 5L29 16L3 27L8.5 16L3 5Z"
            fill="#1a1a21"
            stroke="#ffffff"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 16L29 16L3 27L8.5 16Z"
            fill="#10b981"
            fillOpacity="0.92"
          />
        </svg>
      </div>
    </>
  );
}

export default function FlyToCartLayer({ flights, onLand }) {
  if (!flights.length) return null;
  return (
    <div className="fixed inset-0 pointer-events-none z-[100]" aria-hidden="true">
      {flights.map((f) => (
        <PaperPlaneFlight key={f.id} flight={f} onLand={onLand} />
      ))}
    </div>
  );
}
