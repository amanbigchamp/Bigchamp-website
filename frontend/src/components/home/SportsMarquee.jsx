import React from 'react';

export function SportsMarquee() {
  const items = [
    'CRICKET',
    'FOOTBALL',
    'FITNESS',
    'FOOTWEAR',
    'APPAREL',
    'SPORTS LIFESTYLE',
  ];

  return (
    <div className="w-full bg-[#fffdf8] border-y border-[#dedfd6] py-4 overflow-hidden relative select-none">
      <div className="flex items-center whitespace-nowrap animate-ticker">
        {/* Copy 1 */}
        {items.map((item, idx) => (
          <div key={`m1-${idx}`} className="inline-flex items-center mx-6 sm:mx-10 group">
            <span className="text-sm sm:text-base font-syne font-black tracking-[0.35em] text-[#18384e]/75 font-display group-hover:text-[#2f7d94] transition-colors">
              {item}
            </span>
            <span className="ml-6 sm:ml-10 text-[#d97862] font-mono text-xs">✦</span>
          </div>
        ))}

        {/* Copy 2 for seamless loop */}
        {items.map((item, idx) => (
          <div key={`m2-${idx}`} className="inline-flex items-center mx-6 sm:mx-10 group">
            <span className="text-sm sm:text-base font-syne font-black tracking-[0.35em] text-[#18384e]/75 font-display group-hover:text-[#2f7d94] transition-colors">
              {item}
            </span>
            <span className="ml-6 sm:ml-10 text-[#d97862] font-mono text-xs">✦</span>
          </div>
        ))}

        {/* Copy 3 for ultra-wide screens */}
        {items.map((item, idx) => (
          <div key={`m3-${idx}`} className="inline-flex items-center mx-6 sm:mx-10 group">
            <span className="text-sm sm:text-base font-syne font-black tracking-[0.35em] text-[#18384e]/75 font-display group-hover:text-[#2f7d94] transition-colors">
              {item}
            </span>
            <span className="ml-6 sm:ml-10 text-[#d97862] font-mono text-xs">✦</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default SportsMarquee;

