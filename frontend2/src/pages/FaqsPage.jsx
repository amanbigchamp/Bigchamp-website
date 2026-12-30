import React, { useState } from 'react';
import { ArrowLeft, Plus, Minus, Truck, RotateCcw, ShieldCheck, Headphones } from 'lucide-react';
import { FAQS } from '../data/quantumData';

export default function FaqsPage({ onNavigate }) {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="min-h-[80vh] bg-white">
      <section className="bg-[#f8f9fb] border-b border-gray-100 py-12 lg:py-16">
        <div className="max-w-[1100px] mx-auto px-6">
          <button
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[#1a1a21] mb-4 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Overview
          </button>
          <h1 className="font-display text-4xl lg:text-5xl font-semibold text-[#1a1a21]">
            Help Center &amp; FAQs
          </h1>
          <p className="text-sm sm:text-base text-gray-500 mt-2 max-w-xl">
            Everything you need to know about Bigchamp Sports Gear, Athlete &amp; Defense Dorms, Sports Physio, and the ₹100 VIP Pass.
          </p>
        </div>
      </section>

      <section className="max-w-[1100px] mx-auto px-6 py-14 space-y-4">
        {FAQS.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={faq.q} className="rounded-2xl border border-gray-200 overflow-hidden">
              <button
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                className="w-full px-6 py-5 flex items-center justify-between text-left bg-white hover:bg-gray-50 transition"
              >
                <span className="font-display text-base sm:text-lg font-semibold text-[#1a1a21]">
                  {faq.q}
                </span>
                {isOpen ? (
                  <Minus className="w-4 h-4 text-gray-500 shrink-0" />
                ) : (
                  <Plus className="w-4 h-4 text-gray-500 shrink-0" />
                )}
              </button>
              {isOpen && (
                <div className="px-6 pb-5 text-sm text-gray-600 leading-relaxed bg-white border-t border-gray-100 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-10">
          {[
            { icon: Truck, title: 'Same-Day Dispatch', desc: 'Orders before 2 PM ship fast across India' },
            { icon: RotateCcw, title: '14-Day Returns', desc: 'Hassle-free size exchange & returns' },
            { icon: ShieldCheck, title: '₹100 VIP Protection', desc: '15% off gear, stays & physio for 334 days' },
            { icon: Headphones, title: '7-Day Support', desc: 'Dedicated athlete & parent helpdesk' },
          ].map((b) => (
            <div key={b.title} className="rounded-2xl bg-[#f8f9fb] p-5 border border-gray-100">
              <b.icon className="w-5 h-5 text-[#1a1a21] mb-3" />
              <h3 className="font-display text-sm font-semibold text-[#1a1a21]">{b.title}</h3>
              <p className="text-xs text-gray-500 mt-1">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
