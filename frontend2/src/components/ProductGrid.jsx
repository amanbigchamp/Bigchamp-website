import React, { useState } from 'react';
import { Plus, Check } from 'lucide-react';
import { PRODUCTS } from '../data/storeData';

export function ProductGrid({ onAddToCart }) {
  const [filter, setFilter] = useState('All');
  const [addedId, setAddedId] = useState(null);

  const categories = ['All', 'Cricket', 'Footwear', 'Fitness'];
  const items = filter === 'All' ? PRODUCTS : PRODUCTS.filter((p) => p.category === filter);

  const handleAdd = (product) => {
    setAddedId(product.id);
    onAddToCart(product);
    setTimeout(() => setAddedId(null), 800);
  };

  return (
    <section id="products" className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-20 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#2F7D94]">
            Gear Store
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#18384E]">
            Popular Equipment
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                filter === cat
                  ? 'bg-[#18384E] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
        {items.map((item) => {
          const isAdded = addedId === item.id;
          return (
            <div
              key={item.id}
              className="group bg-[#F8FAFC] rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 border border-slate-200/70 hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div className="aspect-[4/3] rounded-xl sm:rounded-2xl overflow-hidden bg-white mb-2.5 sm:mb-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="px-1 space-y-3">
                <div>
                  <span className="text-[11px] font-semibold text-[#2F7D94]">
                    {item.category}
                  </span>
                  <h3 className="text-xs sm:text-base font-bold text-[#18384E] mt-0.5 line-clamp-2 sm:line-clamp-1">
                    {item.name}
                  </h3>
                </div>

                <div className="flex items-center justify-between gap-1 pt-2 border-t border-slate-200/70">
                  <div>
                    <div className="text-sm sm:text-lg font-extrabold text-[#18384E]">
                      ₹{item.price.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] sm:text-[11px] font-medium text-[#D97862]">
                      VIP: ₹{item.vipPrice.toLocaleString('en-IN')}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAdd(item)}
                    className={`px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer shrink-0 ${
                      isAdded
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white hover:bg-[#18384E] text-[#18384E] hover:text-white border border-slate-200 shadow-2xs'
                    }`}
                  >
                    {isAdded ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    <span>{isAdded ? 'Added' : 'Add'}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
