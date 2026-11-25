import React from 'react';
import { Link } from 'react-router-dom';

export function BrandEmblem({ className = '', height = 'h-9' }) {
  return (
    <span className={`inline-flex items-center shrink-0 ${className}`}>
      <img
        src="/assets/brand_emblem_v2.png"
        alt="BIGCHAMP"
        className={`${height} w-auto drop-shadow-[0_1px_3px_rgba(24,56,78,0.15)]`}
      />
    </span>
  );
}

export function BrandLockup({
  to = '/',
  tagline = 'Sports Commerce',
  showTagline = true,
  className = '',
  asLink = true,
  size = 'default',
}) {
  const isSm = size === 'sm';
  const isLg = size === 'lg';

  const content = (
    <div className={`flex items-center gap-3 ${className}`}>
      <img
        src="/assets/brand_emblem_v2.png"
        alt="Bigchamp Winged Crest"
        className={`${isSm ? 'h-7' : isLg ? 'h-11' : 'h-9'} w-auto shrink-0 drop-shadow-[0_1px_3px_rgba(24,56,78,0.15)] group-hover:scale-105 transition-transform`}
      />
      <div className="flex flex-col">
        <span className={`font-extrabold tracking-wider font-display leading-tight italic text-[#18384e] ${
          isSm ? 'text-lg' : isLg ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
        }`}>
          BIGCHAMP
        </span>
        {showTagline && (
          <span className={`font-mono uppercase tracking-[0.25em] -mt-0.5 font-bold text-[#2f7d94] ${
            isSm ? 'text-[8px]' : 'text-[9px]'
          }`}>
            {tagline}
          </span>
        )}
      </div>
    </div>
  );

  return asLink ? (
    <Link to={to} className="inline-block group select-none" aria-label="Bigchamp home">
      {content}
    </Link>
  ) : (
    <div className="inline-block select-none">{content}</div>
  );
}

export default BrandLockup;
