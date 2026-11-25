import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Layers } from 'lucide-react';
import api from '../../services/api';

const CATEGORY_VISUALS = {
  GEARS: {
    title: 'Cricket & Team Sports',
    subtitle: 'MATCH-GRADE EQUIPMENT',
    description: 'Certified English Willow, four-piece leather balls, and tournament equipment.',
    image: 'https://images.unsplash.com/photo-1531415074868-036b1c57e3ce?w=900&auto=format&fit=crop&q=80',
    fallbackImage: '/images/collections/gears.jpg',
    badge: 'Tournament Approved',
  },
  APPAREL: {
    title: 'Performance Apparel & Shoes',
    subtitle: 'ENGINEERED ACTIVEWEAR',
    description: 'High-velocity running spikes, dry-fit jerseys, and thermal compression wear.',
    image: 'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=900&auto=format&fit=crop&q=80',
    fallbackImage: '/images/collections/apparel.jpg',
    badge: 'Pro Fit',
  },
  FITNESS: {
    title: 'Gym & Athletic Conditioning',
    subtitle: 'STRENGTH & RECOVERY',
    description: 'Eco-grip mats, cast iron dumbbells, speed skipping ropes, and recovery foam.',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=900&auto=format&fit=crop&q=80',
    fallbackImage: '/images/collections/fitness.jpg',
    badge: 'High Durability',
  },
  EXCLUSIVE: {
    title: 'VIP Pass & Exclusives',
    subtitle: 'MEMBER PRIVILEGES',
    description: 'Digital pass perks, Cookey tokens, and priority access to limited edition drops.',
    image: 'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=900&auto=format&fit=crop&q=80',
    fallbackImage: '/images/collections/exclusive.jpg',
    badge: 'Members Only',
  },
  EQUIPMENT: {
    title: 'Field & Tournament Gear',
    subtitle: 'PRECISION TRAINING',
    description: 'Agility ladders, boundary markers, coaching kits, and stadium accessories.',
    image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=900&auto=format&fit=crop&q=80',
    fallbackImage: '/images/collections/gears.jpg',
    badge: 'Club Ready',
  },
};

export function SportsCategoriesSection() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    api
      .get('/categories')
      .then((res) => {
        if (isMounted && Array.isArray(res.data)) {
          const activeCats = res.data.filter((c) => c.active !== false);
          setCategories(activeCats);
        }
      })
      .catch(() => {
        if (isMounted) {
          setCategories([
            { slug: 'gears', name: 'GEARS', product_count: 5 },
            { slug: 'apparel', name: 'APPAREL', product_count: 6 },
            { slug: 'fitness', name: 'FITNESS', product_count: 3 },
            { slug: 'exclusive', name: 'EXCLUSIVE', product_count: 1 },
          ]);
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12">
      {/* Editorial Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#dedfd6] pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-50 border border-cyan-200/80 text-[#2f7d94] text-[10px] sm:text-xs font-mono font-bold uppercase tracking-widest">
            <Layers className="w-3.5 h-3.5 text-[#2f7d94]" />
            <span>Curated Disciplines</span>
          </div>
          <h2 className="font-syne font-black text-2xl sm:text-3xl lg:text-4xl text-[#18384e] tracking-tight uppercase leading-tight">
            SHOP BY <span className="text-[#2f7d94]">SPORT CATEGORY.</span>
          </h2>
          <p className="text-sm sm:text-base text-[#667883] max-w-xl leading-relaxed">
            Explore authentic tournament equipment, performance footwear, and athletic wear engineered for champions.
          </p>
        </div>

        <Link
          to="/catalogue"
          className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#2f7d94] hover:text-[#18384e] uppercase tracking-widest group transition-colors"
        >
          <span>View All Catalog Products</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Dynamic Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {categories.map((cat, idx) => {
          const key = (cat.slug || cat.name || '').toUpperCase();
          const visual = CATEGORY_VISUALS[key] || {
            title: cat.name || key,
            subtitle: 'ATHLETIC COLLECTION',
            description: cat.description || 'Premium gear certified for match rigor.',
            image: '/images/collections/gears.jpg',
            fallbackImage: '/images/collections/gears.jpg',
            badge: 'Certified',
          };

          return (
            <Link
              key={cat._id || cat.id || idx}
              to={`/store?category=${encodeURIComponent(key)}`}
              className="group relative rounded-xl overflow-hidden bg-[#fffdf8] border border-[#dedfd6] hover:border-[#cda590] transition-all duration-500 flex flex-col justify-between min-h-[300px] sm:min-h-[380px] shadow-[0_12px_32px_rgba(38,54,67,.07)] hover:-translate-y-1"
            >
              {/* Category Background Image */}
              <div className="absolute inset-0 z-0 overflow-hidden">
                <img
                  src={visual.image}
                  alt={visual.title}
                  className="w-full h-[230px] sm:h-[280px] object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = visual.fallbackImage || '/images/collections/gears.jpg';
                  }}
                />
              </div>

              {/* Card Top: Badges & Product Count */}
              <div className="relative z-10 p-4 sm:p-6 flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-md bg-[#fffdf8] border border-[#dedfd6] text-[#172d3f] text-[10px] font-mono font-bold uppercase tracking-wider">
                  {visual.badge}
                </span>

                {cat.product_count !== undefined && (
                  <span className="px-2.5 py-0.5 rounded-md bg-[#f1e5dc] text-[#94583e] border border-[#e8d6ca] text-[11px] font-mono font-bold">
                    {cat.product_count} items
                  </span>
                )}
              </div>

              {/* Card Bottom: Content & CTA with Frosted Backplate */}
              <div className="relative z-10 p-4 sm:p-6 space-y-2 bg-[#fffdf8]">
                <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#94583e] block font-bold">
                  {visual.subtitle}
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-[#172d3f] font-display leading-tight group-hover:text-[#94583e] transition-colors">
                  {visual.title}
                </h3>
                <p className="text-xs text-[#697887] line-clamp-2 leading-relaxed">
                  {visual.description}
                </p>

                <div className="pt-3 flex items-center gap-1.5 text-xs font-bold text-[#172d3f] group-hover:text-[#94583e] transition-colors">
                  <span>Explore Collection</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform text-[#94583e]" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default SportsCategoriesSection;

