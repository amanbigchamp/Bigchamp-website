import React from 'react';
import { COMMUNITIES } from '../data/storeData';

export function WhoWeServe() {
  return (
    <section id="community" className="bg-[#F8FAFC] py-16 sm:py-20 border-y border-slate-100">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
        <div className="max-w-xl space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#2F7D94]">
            Community
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#18384E]">
            Built for dedicated achievers.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {COMMUNITIES.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-3xl overflow-hidden border border-slate-200/70 shadow-xs flex flex-col"
            >
              <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                <img
                  src={c.image}
                  alt={c.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 space-y-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EEF5F7] text-[#2F7D94] text-[11px] font-semibold">
                  {c.perk}
                </span>
                <h3 className="text-lg font-bold text-[#18384E]">{c.title}</h3>
                <p className="text-xs text-slate-500">{c.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
