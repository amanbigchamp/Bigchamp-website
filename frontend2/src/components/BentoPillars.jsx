import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ECOSYSTEM_CARDS } from '../data/storeData';

export function BentoPillars() {
  return (
    <section id="ecosystem" className="bg-[#F8FAFC] py-16 sm:py-20 border-y border-slate-100">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#2F7D94]">
            One Platform
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#18384E]">
            Four essentials, built together.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {ECOSYSTEM_CARDS.map((card) => (
            <a
              key={card.id}
              href={card.href}
              className="group bg-white rounded-3xl overflow-hidden border border-slate-200/70 hover:border-[#2F7D94]/40 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden bg-slate-100 relative">
                <img
                  src={card.image}
                  alt={card.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-xs text-[10px] font-bold text-[#18384E]">
                  {card.tag}
                </span>
              </div>

              <div className="p-5 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-[#18384E]">{card.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{card.subtitle}</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-[#18384E] text-[#18384E] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
