import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  X,
  ChevronDown,
  ChevronRight,
  RefreshCw,
  CheckCircle2,
  Tag,
  Sparkles,
  ShoppingBag,
} from 'lucide-react';
import api from '../../services/api';
import { ProductCard } from '../../components/product/ProductCard';

const CATEGORY_LABELS = {
  ALL: 'All Products',
  GEARS: 'Cricket & Team Gears',
  APPAREL: 'Apparel & Footwear',
  FITNESS: 'Gym & Conditioning',
  EXCLUSIVE: 'VIP & Exclusives',
  EQUIPMENT: 'Field & Training Gear',
};

const PRICE_RANGES = [
  { id: 'ALL', label: 'All Prices' },
  { id: 'UNDER_1000', label: 'Under ₹1,000' },
  { id: '1000_3000', label: '₹1,000 – ₹3,000' },
  { id: '3000_5000', label: '₹3,000 – ₹5,000' },
  { id: 'ABOVE_5000', label: 'Above ₹5,000' },
];

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState(['ALL', 'GEARS', 'APPAREL', 'FITNESS', 'EXCLUSIVE']);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Filter states synchronized with URL
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [categoryFilter, setCategoryFilter] = useState((searchParams.get('category') || 'ALL').toUpperCase());
  const [priceRange, setPriceRange] = useState(searchParams.get('price') || 'ALL');
  const [sortOrder, setSortOrder] = useState(searchParams.get('sort') || '');
  const [inStockOnly, setInStockOnly] = useState(searchParams.get('inStock') === 'true');
  const [discountedOnly, setDiscountedOnly] = useState(searchParams.get('deals') === 'true');

  // Sync URL query params into state when navigating from external links
  useEffect(() => {
    const urlCat = (searchParams.get('category') || 'ALL').toUpperCase();
    const urlSearch = searchParams.get('search') || '';
    const urlSort = searchParams.get('sort') || '';
    const urlPrice = searchParams.get('price') || 'ALL';
    setCategoryFilter(urlCat);
    setSearchInput(urlSearch);
    setSortOrder(urlSort);
    setPriceRange(urlPrice);
  }, [searchParams]);

  // Fetch categories & all active products
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    Promise.all([
      api.get('/products?active=true&limit=100').catch(() => ({ data: [] })),
      api.get('/categories').catch(() => ({ data: [] })),
    ]).then(([prodRes, catRes]) => {
      if (!isMounted) return;
      const prods = Array.isArray(prodRes.data) ? prodRes.data : [];
      setAllProducts(prods);

      if (Array.isArray(catRes.data) && catRes.data.length > 0) {
        const names = catRes.data
          .filter((c) => c.active !== false)
          .map((c) => (c.slug || c.name || '').toUpperCase())
          .filter(Boolean);
        setCategories(['ALL', ...Array.from(new Set(names))]);
      } else if (prods.length > 0) {
        const derived = Array.from(new Set(prods.map((p) => (p.category || '').toUpperCase()).filter(Boolean)));
        setCategories(['ALL', ...derived]);
      }
      setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const updateUrlParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (!v || v === 'ALL' || v === false) {
        next.delete(k);
      } else {
        next.set(k, String(v));
      }
    });
    setSearchParams(next, { replace: true });
  };

  const resetAllFilters = () => {
    setSearchInput('');
    setCategoryFilter('ALL');
    setPriceRange('ALL');
    setSortOrder('');
    setInStockOnly(false);
    setDiscountedOnly(false);
    setSearchParams({}, { replace: true });
  };

  // Client-side instant filtering & sorting over complete catalog
  const filteredProducts = useMemo(() => {
    let list = [...allProducts];

    if (categoryFilter && categoryFilter !== 'ALL') {
      list = list.filter((p) => (p.category || '').toUpperCase() === categoryFilter);
    }

    if (searchInput.trim()) {
      const q = searchInput.trim().toLowerCase();
      list = list.filter(
        (p) =>
          (p.name || '').toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q) ||
          (p.sport || '').toLowerCase().includes(q)
      );
    }

    if (priceRange !== 'ALL') {
      list = list.filter((p) => {
        const price = (p.price_paise || 0) / 100;
        if (priceRange === 'UNDER_1000') return price < 1000;
        if (priceRange === '1000_3000') return price >= 1000 && price <= 3000;
        if (priceRange === '3000_5000') return price > 3000 && price <= 5000;
        if (priceRange === 'ABOVE_5000') return price > 5000;
        return true;
      });
    }

    if (inStockOnly) {
      list = list.filter((p) => {
        const st = p.stock !== undefined ? p.stock : p.stock_quantity !== undefined ? p.stock_quantity : 999;
        return st > 0;
      });
    }

    if (discountedOnly) {
      list = list.filter((p) => {
        const price = p.price_paise || 0;
        const mrp = p.compare_at_price_paise || p.mrp_paise || 0;
        return mrp > price;
      });
    }

    if (sortOrder === 'price_asc') {
      list.sort((a, b) => (a.price_paise || 0) - (b.price_paise || 0));
    } else if (sortOrder === 'price_desc') {
      list.sort((a, b) => (b.price_paise || 0) - (a.price_paise || 0));
    } else if (sortOrder === 'newest') {
      list.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    }

    return list;
  }, [allProducts, categoryFilter, searchInput, priceRange, inStockOnly, discountedOnly, sortOrder]);

  // Category counts from allProducts
  const categoryCounts = useMemo(() => {
    const counts = { ALL: allProducts.length };
    allProducts.forEach((p) => {
      const c = (p.category || '').toUpperCase();
      if (c) counts[c] = (counts[c] || 0) + 1;
    });
    return counts;
  }, [allProducts]);

  const activeFilterCount =
    (categoryFilter !== 'ALL' ? 1 : 0) +
    (priceRange !== 'ALL' ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (discountedOnly ? 1 : 0) +
    (searchInput.trim() ? 1 : 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 sm:-mt-6 pb-6 space-y-4 text-[#18384e]">
      <style>{`
        .bc-pane-scroll::-webkit-scrollbar {
          width: 5px;
        }
        .bc-pane-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .bc-pane-scroll::-webkit-scrollbar-thumb {
          background: rgba(24, 56, 78, 0.16);
          border-radius: 9999px;
        }
        .bc-pane-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(47, 125, 148, 0.45);
        }
      `}</style>
      {/* Compact Breadcrumb & Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#dedfd6] pb-3.5">
        <div className="space-y-1">
          <nav className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <Link to="/" className="hover:text-[#18384e] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3 h-3 text-slate-400" />
            <Link to="/store" className="hover:text-[#18384e] transition-colors">
              Store
            </Link>
            <ChevronRight className="w-3 h-3 text-slate-400" />
            <span className="text-[#18384e] font-bold">All Products</span>
          </nav>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-syne font-black text-xl sm:text-2xl lg:text-3xl text-[#18384e] tracking-tight uppercase leading-none">
              ALL SPORTS <span className="text-[#2f7d94]">PRODUCTS.</span>
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-50 border border-cyan-200/80 text-[#2f7d94] text-[10px] font-mono font-bold uppercase tracking-wider">
              <ShoppingBag className="w-3 h-3 text-[#2f7d94]" />
              <span>{allProducts.length} Items</span>
            </span>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-72 shrink-0">
          <input
            type="text"
            placeholder="Search products, sport..."
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              updateUrlParams({ search: e.target.value });
            }}
            className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-white border border-slate-200/90 rounded-xl shadow-xs focus:outline-none focus:border-[#2f7d94] focus:ring-1 focus:ring-[#2f7d94] text-[#18384e] placeholder-slate-400"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                updateUrlParams({ search: '' });
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#18384e] cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Layout: Left Filter Sidebar + Right Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Mobile Filter Trigger */}
        <div className="lg:hidden flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold uppercase tracking-wider text-[#18384e] shadow-xs cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#2f7d94]" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#d97862] text-white text-[10px]">
                {activeFilterCount}
              </span>
            )}
          </button>

          <span className="text-xs font-mono text-slate-500">
            {filteredProducts.length} Products
          </span>
        </div>

        {/* Left Sidebar: Independent Scrollable Filter Panel */}
        <aside
          data-lenis-prevent
          className={`lg:col-span-3 lg:h-[calc(100vh-11rem)] lg:overflow-y-auto lg:pr-1.5 bc-pane-scroll ${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-6">
            {/* Sidebar Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#2f7d94]" />
                <h2 className="font-syne font-black text-sm uppercase tracking-wider text-[#18384e]">
                  Filters
                </h2>
              </div>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-[11px] font-bold text-[#d97862] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* 1. Category Filter */}
            <div className="space-y-2.5">
              <h3 className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-500">
                Categories
              </h3>
              <div className="space-y-1.5">
                {categories.map((cat) => {
                  const isActive = categoryFilter === cat;
                  const count = categoryCounts[cat] || 0;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setCategoryFilter(cat);
                        updateUrlParams({ category: cat });
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                        isActive
                          ? 'bg-cyan-50 text-[#2f7d94] font-bold border border-cyan-200/80'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-[#18384e] font-medium border border-transparent'
                      }`}
                    >
                      <span className="truncate">{CATEGORY_LABELS[cat] || cat}</span>
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                          isActive ? 'bg-white text-[#2f7d94]' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Price Range Filter */}
            <div className="space-y-2.5 pt-4 border-t border-slate-100">
              <h3 className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-500">
                Price Range
              </h3>
              <div className="space-y-1.5">
                {PRICE_RANGES.map((range) => {
                  const isActive = priceRange === range.id;
                  return (
                    <label
                      key={range.id}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs cursor-pointer transition-all ${
                        isActive
                          ? 'bg-rose-50/70 text-[#d97862] font-bold border border-rose-200/60'
                          : 'text-slate-600 hover:bg-slate-50 font-medium border border-transparent'
                      }`}
                    >
                      <input
                        type="radio"
                        name="priceRange"
                        checked={isActive}
                        onChange={() => {
                          setPriceRange(range.id);
                          updateUrlParams({ price: range.id });
                        }}
                        className="accent-[#d97862] w-3.5 h-3.5 cursor-pointer"
                      />
                      <span>{range.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 3. Availability & Deals */}
            <div className="space-y-2.5 pt-4 border-t border-slate-100">
              <h3 className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-500">
                Availability & Offers
              </h3>
              <label className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-slate-50 cursor-pointer text-xs text-slate-700 font-medium">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>In Stock Only</span>
                </span>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => {
                    setInStockOnly(e.target.checked);
                    updateUrlParams({ inStock: e.target.checked });
                  }}
                  className="accent-[#2f7d94] w-4 h-4 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-slate-50 cursor-pointer text-xs text-slate-700 font-medium">
                <span className="flex items-center gap-2">
                  <Tag className="w-3.5 h-3.5 text-[#d97862]" />
                  <span>Discounted Deals</span>
                </span>
                <input
                  type="checkbox"
                  checked={discountedOnly}
                  onChange={(e) => {
                    setDiscountedOnly(e.target.checked);
                    updateUrlParams({ deals: e.target.checked });
                  }}
                  className="accent-[#d97862] w-4 h-4 rounded cursor-pointer"
                />
              </label>
            </div>
          </div>
        </aside>

        {/* Right Main Content: Independent Scrollable Sort Bar + Complete Products Grid */}
        <div
          data-lenis-prevent
          className="lg:col-span-9 lg:h-[calc(100vh-11rem)] lg:overflow-y-auto lg:pr-2 bc-pane-scroll space-y-4 pb-6"
        >
          {/* Top Sort & Status Bar */}
          <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 bg-white/95 backdrop-blur-md rounded-2xl px-4 py-2.5 border border-slate-200/90 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono text-slate-500">
                Showing <strong className="text-[#18384e]">{filteredProducts.length}</strong> of{' '}
                {allProducts.length} products
              </span>

              {categoryFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => {
                    setCategoryFilter('ALL');
                    updateUrlParams({ category: 'ALL' });
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-cyan-50 text-[#2f7d94] border border-cyan-200 text-[11px] font-bold cursor-pointer"
                >
                  <span>{categoryFilter}</span>
                  <X className="w-3 h-3" />
                </button>
              )}

              {priceRange !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => {
                    setPriceRange('ALL');
                    updateUrlParams({ price: 'ALL' });
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-[#d97862] border border-rose-200 text-[11px] font-bold cursor-pointer"
                >
                  <span>{PRICE_RANGES.find((r) => r.id === priceRange)?.label}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="relative">
              <select
                value={sortOrder}
                onChange={(e) => {
                  setSortOrder(e.target.value);
                  updateUrlParams({ sort: e.target.value });
                }}
                className="appearance-none pl-3 pr-8 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-[#18384e] font-bold focus:outline-none focus:border-[#2f7d94] cursor-pointer"
              >
                <option value="">Sort: Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="newest">Newest Arrivals</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-2xl p-4 border border-slate-200/80 animate-pulse space-y-3"
                >
                  <div className="w-full aspect-square bg-slate-100 rounded-xl" />
                  <div className="h-4 bg-slate-100 rounded w-3/4" />
                  <div className="h-4 bg-slate-100 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 border border-slate-200/90 text-center space-y-4 shadow-sm">
              <Sparkles className="w-10 h-10 text-[#d97862] mx-auto opacity-80" />
              <h3 className="font-syne font-black text-lg uppercase text-[#18384e]">
                No Matching Products Found
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                Try clearing some filters or searching for another equipment category.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#18384e] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#204965] transition-all cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Show All Products</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product._id || product.id || product.slug} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
