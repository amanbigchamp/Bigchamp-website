import React, { useState } from 'react';
import { Plus, Minus, Truck, RotateCcw, ShieldCheck, Headphones, ArrowLeft, ArrowRight, Instagram, Youtube } from 'lucide-react';
import { FAQS, TESTIMONIALS } from '../data/quantumData';

const SOCIAL_PHOTOS = [
  '/images/products/bc-shoe-mint-court.jpg',
  '/images/products/bc-look-black-runner.jpg',
  '/images/products/bc-tee-white-back.jpg',
  '/images/products/bc-cap-camo.jpg',
  '/images/products/bc-sneaker-white.jpg',
];

export default function FaqTestimonialsFooter() {
  const [openFaq, setOpenFaq] = useState(0);
  const [tIdx, setTIdx] = useState(0);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const t = TESTIMONIALS[tIdx];

  return (
    <>
      {/* Sticky Left FAQ + Right Accordion */}
      <section id="faqs" className="py-16 lg:py-24 bg-white border-t border-gray-100">
        <div className="max-w-[1400px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <h2 className="font-display text-3xl lg:text-5xl font-semibold text-[#1a1a21] leading-tight mb-3">
              Frequently <br /> asked questions
            </h2>
            <p className="text-sm text-gray-500 mb-6">Still looking for an answer?</p>
            <a
              href="#footer"
              className="inline-block bg-[#1a1a21] text-white text-xs font-semibold px-6 py-3 rounded-full hover:bg-black transition"
            >
              Contact us
            </a>
          </div>

          <div className="lg:col-span-7 divide-y divide-gray-200 border-t border-b border-gray-200">
            {FAQS.map((f, i) => {
              const isOpen = openFaq === i;
              return (
                <div key={f.q} className="py-5">
                  <button
                    onClick={() => setOpenFaq(isOpen ? -1 : i)}
                    className="w-full flex items-center justify-between gap-4 text-left"
                  >
                    <span className="font-display text-base sm:text-lg font-medium text-[#1a1a21]">
                      {f.q}
                    </span>
                    <span className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center shrink-0">
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="text-sm text-gray-600 mt-3 leading-relaxed pr-8">{f.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Rounded Gradient Testimonial Carousel */}
      <section className="py-10 bg-white">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-[#47252b] via-[#262335] to-[#121c2c] text-white p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4">
              <div className="aspect-[4/4.5] rounded-2xl overflow-hidden">
                <img src={t.photo} alt={t.author} className="w-full h-full object-cover" />
              </div>
            </div>

            <div className="lg:col-span-8 space-y-6">
              <p className="font-display text-xl sm:text-3xl font-medium leading-snug">
                {t.quote}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-emerald-400">● {t.author}</p>
                  <p className="text-xs text-white/70 mt-0.5">
                    {t.role} • Purchased: <span className="underline">{t.item}</span>
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-xl bg-white p-1 overflow-hidden">
                    <img src={t.itemImg} alt={t.item} className="w-full h-full object-cover rounded-lg" />
                  </div>
                  <div className="flex items-center gap-2 bg-white/10 rounded-full px-3 py-1.5">
                    <button
                      onClick={() => setTIdx((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
                      aria-label="Prev testimonial"
                      className="p-1 hover:opacity-70"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <span className="text-xs text-white/50">•</span>
                    <button
                      onClick={() => setTIdx((i) => (i + 1) % TESTIMONIALS.length)}
                      aria-label="Next testimonial"
                      className="p-1 hover:opacity-70"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Trust Strip */}
      <section className="py-12 bg-white border-b border-gray-100">
        <div className="max-w-[1400px] mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {[
            { icon: Truck, title: 'Fast free shipping', desc: 'Free insured shipping on VIP orders' },
            { icon: RotateCcw, title: 'Hassle-free returns', desc: 'Easy returns within 14 days of delivery' },
            { icon: ShieldCheck, title: '100% secure checkout', desc: 'All payments are processed securely' },
            { icon: Headphones, title: 'Athlete Support', desc: 'Our support team is available 24/7' },
          ].map((item) => (
            <div key={item.title} className="flex flex-col items-center">
              <div className="w-10 h-10 rounded-full bg-[#f5f5f7] flex items-center justify-center mb-3">
                <item.icon className="w-4 h-4 text-[#1a1a21]" />
              </div>
              <h4 className="text-sm font-semibold text-[#1a1a21]">{item.title}</h4>
              <p className="text-xs text-gray-500 mt-1">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Social Gallery */}
      <section className="py-14 bg-white">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1a1a21]">
                Social
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                We look forward to seeing you on our athlete channels
              </p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="#footer"
                className="inline-flex items-center gap-1.5 border border-gray-200 rounded-full px-4 py-2 text-xs font-semibold hover:border-[#1a1a21] transition"
              >
                <Instagram className="w-3.5 h-3.5" /> Instagram
              </a>
              <a
                href="#footer"
                className="inline-flex items-center gap-1.5 border border-gray-200 rounded-full px-4 py-2 text-xs font-semibold hover:border-[#1a1a21] transition"
              >
                <Youtube className="w-3.5 h-3.5" /> YouTube
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {SOCIAL_PHOTOS.map((src, i) => (
              <div key={i} className="aspect-square rounded-2xl overflow-hidden bg-gray-100">
                <img
                  src={src}
                  alt="Bigchamp Community"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dark Quantum Footer with Giant Watermark */}
      <footer id="footer" className="bg-[#111116] text-white pt-16 pb-6 overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 pb-14 border-b border-white/10">
          <div className="lg:col-span-5 space-y-4">
            <div className="font-display font-extrabold text-xl tracking-[0.14em] uppercase">
              BIGCHAMP
            </div>
            <h3 className="font-display text-2xl font-semibold">Subscribe our newsletter</h3>
            <p className="text-xs text-white/60">
              Stay in the loop with exclusive gear drops, athlete stay openings &amp; VIP perks.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email) setSubscribed(true);
              }}
              className="flex items-center bg-white/5 border border-white/15 rounded-full p-1 max-w-md"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 bg-transparent px-4 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none"
              />
              <button
                type="submit"
                className="bg-white text-[#1a1a21] text-xs font-semibold px-5 py-2.5 rounded-full hover:bg-gray-100 transition"
              >
                {subscribed ? 'Joined!' : 'Subscribe'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-3 lg:col-start-8 space-y-2.5 text-xs">
            <p className="font-semibold text-white mb-3">Help</p>
            <a href="#faqs" className="block text-white/60 hover:text-white">Privacy Policy</a>
            <a href="#faqs" className="block text-white/60 hover:text-white">Refund Policy</a>
            <a href="#faqs" className="block text-white/60 hover:text-white">Shipping Policy</a>
            <a href="#faqs" className="block text-white/60 hover:text-white">Orders &amp; Stays</a>
          </div>

          <div className="lg:col-span-2 space-y-2.5 text-xs">
            <p className="font-semibold text-white mb-3">About us</p>
            <a href="#faqs" className="block text-white/60 hover:text-white">FAQs</a>
            <a href="#ecosystem" className="block text-white/60 hover:text-white">Our Story</a>
            <a href="#bundles" className="block text-white/60 hover:text-white">Bundle Builder</a>
            <a href="#footer" className="block text-white/60 hover:text-white">Contact</a>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="max-w-[1400px] mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-[11px] text-white/50">
          <span>© 2026, Bigchamp Sports Ecosystem • Quantum Edition</span>
          <span>India (INR ₹)</span>
        </div>

        {/* Massive Full-Width Footer Wordmark (Quantum signature) */}
        <div
          aria-hidden="true"
          className="select-none font-display font-extrabold text-[15vw] leading-[0.82] tracking-tight text-white/[0.06] text-center uppercase overflow-hidden whitespace-nowrap"
        >
          BIGCHAMP
        </div>
      </footer>
    </>
  );
}
