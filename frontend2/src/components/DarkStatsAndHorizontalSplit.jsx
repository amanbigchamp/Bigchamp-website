import React, { useRef } from 'react';
import { ArrowUpRight, Award, Home, HeartPulse } from 'lucide-react';
import { useScrollProgress } from '../hooks/useScrollProgress';

const SPLIT_CARDS = [
  {
    eyebrow: '01 • ATHLETES',
    title: 'Play harder. Recover faster.',
    desc: 'Tour-grade cricket bats, running shoes, stadium-side clean dorms, and same-day sports physio.',
    image: '/images/q_scroll_1.jpg',
    cta: 'Athlete Track',
  },
  {
    eyebrow: '02 • ARMY & DEFENSE',
    title: '5 AM drills. Disciplined stays.',
    desc: 'Built for NDA, CDS & Agniveer aspirants — 1600m trial footwear, nutritious mess & academy hostels.',
    image: '/images/q_cat_defense.jpg',
    cta: 'Defense Track',
  },
  {
    eyebrow: '03 • STUDENTS & SCHOLARS',
    title: 'Quiet desks. Healthy posture.',
    desc: 'Calm scholar dorms with 24x7 study lounges, ergonomic seating, and neck & spine physio care.',
    image: '/images/scholar_desk.jpg',
    cta: 'Scholar Track',
  },
];

const FEED_STORIES = [
  {
    img: '/images/q_feed_1.jpg',
    title: 'Matchday Cricket Prep',
    thumb: '/images/cricket_bat.jpg',
  },
  {
    img: '/images/q_cat_defense.jpg',
    title: '5 AM Army Physical',
    thumb: '/images/q_prod_shoes.jpg',
  },
  {
    img: '/images/scholar_desk.jpg',
    title: 'Scholar Study Hub',
    thumb: '/images/q_cat_stays.jpg',
  },
  {
    img: '/images/q_cat_physio.jpg',
    title: 'Sports Physio Rehab',
    thumb: '/images/q_prod_watch.jpg',
  },
];

export default function DarkStatsAndHorizontalSplit() {
  const splitRef = useRef(null);
  const progress = useScrollProgress(splitRef);
  const shiftX = -(progress * 56);

  return (
    <>
      <section className="bg-black text-white pt-20 pb-10 overflow-hidden">
        <div className="max-w-[1100px] mx-auto px-6 text-center">
          <h2 className="font-display text-3xl sm:text-5xl font-semibold mb-3">
            Built for Discipline &amp; Growth
          </h2>
          <p className="text-sm text-white/70 max-w-xl mx-auto mb-10">
            One unified platform connecting Athletes, Defense Aspirants, and Students with verified stays, gear, and sports physiotherapy.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
              <Award className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
              <div className="font-display text-3xl font-bold">₹100</div>
              <div className="text-xs text-white/60 mt-1">Annual VIP Pass (15% Off)</div>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
              <Home className="w-5 h-5 text-sky-400 mx-auto mb-2" />
              <div className="font-display text-3xl font-bold">3 Hubs</div>
              <div className="text-xs text-white/60 mt-1">Athlete • Defense • Scholar Stays</div>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
              <HeartPulse className="w-5 h-5 text-amber-400 mx-auto mb-2" />
              <div className="font-display text-3xl font-bold">24/7</div>
              <div className="text-xs text-white/60 mt-1">Sports Physio &amp; Recovery</div>
            </div>
          </div>

          <a
            href="#featured-product"
            className="inline-flex items-center gap-2 bg-white text-[#1a1a21] text-xs font-semibold px-6 py-3 rounded-full hover:bg-gray-100 transition mb-12"
          >
            Activate VIP Pass <ArrowUpRight className="w-4 h-4" />
          </a>

          <div className="max-w-3xl mx-auto rounded-3xl overflow-hidden border border-white/10">
            <img
              src="/images/q_dark_hero.jpg"
              alt="Bigchamp Discipline"
              className="w-full h-[360px] object-cover"
            />
          </div>
        </div>
      </section>

      <section ref={splitRef} className="relative h-[190vh] bg-[#eef2f6]">
        <div className="sticky top-16 h-[82vh] overflow-hidden flex items-center">
          <div
            className="flex gap-6 px-6 lg:px-12 will-change-transform"
            style={{ transform: `translate3d(${shiftX}%, 0, 0)`, width: '230vw' }}
          >
            {SPLIT_CARDS.map((card) => (
              <div
                key={card.title}
                className="w-[85vw] md:w-[66vw] h-[64vh] rounded-3xl bg-white shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 shrink-0"
              >
                <div className="h-56 md:h-full overflow-hidden">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-8 sm:p-12 flex flex-col justify-center">
                  <span className="text-xs font-semibold text-gray-500 mb-2">
                    {card.eyebrow}
                  </span>
                  <h3 className="font-display text-2xl sm:text-4xl font-semibold text-[#1a1a21] leading-tight mb-3">
                    {card.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-6 leading-relaxed">{card.desc}</p>
                  <div>
                    <a
                      href="#comparison"
                      className="inline-flex items-center gap-2 bg-[#1a1a21] text-white text-xs font-semibold px-5 py-2.5 rounded-full hover:bg-black transition"
                    >
                      {card.cta} <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-[1400px] mx-auto px-6">
          <h2 className="font-display text-3xl lg:text-4xl font-semibold text-center text-[#1a1a21] mb-10">
            Inside the Bigchamp Community
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEED_STORIES.map((st) => (
              <a
                key={st.title}
                href="#bundles"
                className="group relative h-[440px] rounded-2xl overflow-hidden bg-gray-100 block"
              >
                <img
                  src={st.img}
                  alt={st.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 bg-white/95 backdrop-blur rounded-full p-1 pr-3 shadow">
                    <img
                      src={st.thumb}
                      alt={st.title}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <span className="text-[11px] font-semibold text-[#1a1a21]">
                      {st.title}
                    </span>
                  </div>
                  <span className="w-8 h-8 rounded-full bg-white text-[#1a1a21] flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
