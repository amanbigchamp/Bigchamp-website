import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Check, Tag, Eye, AlertTriangle } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import toast from 'react-hot-toast';

export function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addItem } = useCartStore();
  const [isAdding, setIsAdding] = useState(false);

  if (!product) return null;

  const price = (product.price_paise || 0) / 100;
  const compareAtPrice = product.compare_at_price_paise
    ? product.compare_at_price_paise / 100
    : (product.mrp_paise ? product.mrp_paise / 100 : null);
  const discountPercent =
    compareAtPrice && compareAtPrice > price
      ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
      : null;

  const memberPrice = product.member_price_paise ? product.member_price_paise / 100 : null;

  // Real inventory evaluation matching MongoDB schema ('stock')
  const stock =
    product.stock !== undefined
      ? product.stock
      : (product.stock_quantity !== undefined ? product.stock_quantity : 999);
  const isOutOfStock = stock <= 0;
  const isLowStock = stock > 0 && stock <= 5;

  const productSlug = product.slug || product._id;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isOutOfStock) {
      toast.error('Item is currently out of stock');
      return;
    }

    setIsAdding(true);
    addItem({
      _id: product._id,
      slug: product.slug,
      name: product.name,
      price_paise: product.price_paise,
      member_price_paise: product.member_price_paise,
      images: product.images || [],
      category: product.category,
      quantity: 1,
    });

    toast.success(`Added ${product.name} to cart!`, {
      icon: '🛍️',
      duration: 2500,
    });

    setTimeout(() => {
      setIsAdding(false);
    }, 600);
  };

  const primaryImage =
    product.images && product.images.length > 0
      ? product.images[0]
      : '/images/products/placeholder.jpg';

  return (
    <div
      onClick={() => navigate(`/store/${productSlug}`)}
      className="group bg-white border border-slate-200/90 hover:border-[#2f7d94]/50 transition-all duration-300 flex flex-col overflow-hidden relative rounded-2xl h-full shadow-sm hover:shadow-xl hover:-translate-y-1 cursor-pointer"
    >
      {/* Product Image Link */}
      <div className="relative block w-full aspect-[4/3] bg-slate-50 overflow-hidden">
        <img
          src={primaryImage}
          alt={product.name}
          className={`w-full h-full object-cover transition-transform duration-500 ${
            isOutOfStock ? 'grayscale opacity-60' : 'group-hover:scale-105'
          }`}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src =
              'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=600&auto=format&fit=crop&q=60';
          }}
        />

        {/* Badges Overlay */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10 pointer-events-none">
          {product.featured && (
            <span className="bg-[#d97862] text-white text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-sm">
              Featured
            </span>
          )}
          {discountPercent && discountPercent > 0 && (
            <span className="bg-rose-600 text-white text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full shadow-sm">
              -{discountPercent}% OFF
            </span>
          )}
          {product.category && (
            <span className="bg-white/95 text-[#18384e] border border-slate-200/90 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
              {product.category}
            </span>
          )}
        </div>

        {/* Low Stock Indicator */}
        {isLowStock && (
          <div className="absolute top-2.5 right-2.5 z-10 pointer-events-none">
            <span className="bg-amber-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm flex items-center gap-1">
              <AlertTriangle className="w-3 h-3 text-white" />
              Only {stock} left
            </span>
          </div>
        )}

        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/90 backdrop-blur-[2px] flex items-center justify-center p-4">
            <span className="bg-red-600 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-full uppercase tracking-wider shadow-lg">
              Out of Stock
            </span>
          </div>
        )}

        {/* Quick View Hover Action */}
        {!isOutOfStock && (
          <div className="absolute bottom-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
            <span className="bg-white/95 text-[#18384e] border border-slate-200/90 px-2.5 py-1.5 rounded-xl shadow-md flex items-center gap-1 text-xs font-semibold">
              <Eye className="w-3.5 h-3.5 text-[#2f7d94]" />
              <span className="hidden sm:inline">View</span>
            </span>
          </div>
        )}
      </div>

      {/* Product Information */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2 sm:space-y-3 bg-white">
        <div className="space-y-1">
          <Link
            to={`/store/${productSlug}`}
            onClick={(e) => e.stopPropagation()}
            className="block text-xs sm:text-sm font-bold text-[#18384e] hover:text-[#2f7d94] line-clamp-2 transition-colors leading-snug"
          >
            {product.name}
          </Link>
          {product.sport && (
            <span className="text-[10px] sm:text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              {product.sport}
            </span>
          )}
        </div>

        {/* Pricing Block */}
        <div className="pt-2 border-t border-slate-100 flex items-end justify-between gap-1.5 sm:gap-2">
          <div className="flex flex-col min-w-0">
            <div className="flex items-baseline gap-1.5 sm:gap-2">
              <span className="text-sm sm:text-lg font-bold text-[#18384e] truncate">
                ₹{price.toLocaleString('en-IN')}
              </span>
              {compareAtPrice && compareAtPrice > price && (
                <span className="text-[10px] sm:text-xs text-slate-400 line-through font-medium">
                  ₹{compareAtPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            {memberPrice && memberPrice < price && (
              <span className="text-[10px] sm:text-[11px] font-semibold text-[#d97862] flex items-center gap-0.5 truncate">
                <Tag className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                <span className="truncate">VIP: ₹{memberPrice.toLocaleString('en-IN')}</span>
              </span>
            )}
          </div>

          {/* Quick Add Button */}
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock || isAdding}
            className={`p-2 sm:p-2.5 rounded-xl transition-all flex items-center justify-center shrink-0 cursor-pointer ${
              isOutOfStock
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
                : isAdding
                ? 'bg-emerald-500 text-white font-bold'
                : 'bg-gradient-to-r from-[#d97862] to-[#c96853] hover:from-[#c96853] hover:to-[#b55845] text-white font-bold active:scale-95 shadow-md shadow-[#d97862]/20'
            }`}
            aria-label={isOutOfStock ? `${product.name} is out of stock` : `Add ${product.name} to cart`}
            title={isOutOfStock ? 'Currently out of stock' : 'Add to cart'}
          >
            {isAdding ? (
              <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-in zoom-in" />
            ) : (
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
