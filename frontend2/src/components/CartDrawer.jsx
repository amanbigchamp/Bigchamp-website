import React, { useEffect } from 'react';
import { X, Plus, Minus, Trash2, Sparkles } from 'lucide-react';

export default function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  vipActive,
  onToggleVip,
  onCheckout,
}) {
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const subtotal = items.reduce((acc, it) => acc + it.price * it.qty, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        <div className="px-5 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-[#1a1a21]">
            Your Cart ({items.reduce((a, b) => a + b.qty, 0)})
          </h3>
          <button
            onClick={onClose}
            aria-label="Close cart"
            className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-20 text-sm text-gray-500">
              Your bag is empty. Add match gear or build a 15% off bundle.
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 p-3 rounded-2xl bg-[#f5f5f7]"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-16 h-16 rounded-xl object-cover bg-white"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-semibold text-[#1a1a21] truncate">
                    {item.title}
                  </h4>
                  <p className="text-xs font-bold text-[#1a1a21] mt-0.5">
                    ₹{(item.price * item.qty).toLocaleString('en-IN')}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => onUpdateQty(item.id, item.qty - 1)}
                      className="w-6 h-6 rounded-full bg-white flex items-center justify-center border border-gray-200"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-semibold">{item.qty}</span>
                    <button
                      onClick={() => onUpdateQty(item.id, item.qty + 1)}
                      className="w-6 h-6 rounded-full bg-white flex items-center justify-center border border-gray-200"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => onRemove(item.id)}
                  className="p-1.5 text-gray-400 hover:text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="p-6 border-t border-gray-100 space-y-4 bg-white">
          <button
            onClick={onToggleVip}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-between border transition ${
              vipActive
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-[#f5f5f7] border-gray-200 text-[#1a1a21]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Bigchamp Membership (15% Off)
            </span>
            <span>{vipActive ? 'Active ✓' : 'Get Card'}</span>
          </button>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Subtotal</span>
            <span className="font-display text-xl font-bold text-[#1a1a21]">
              ₹{subtotal.toLocaleString('en-IN')}
            </span>
          </div>

          <button
            disabled={items.length === 0}
            onClick={() => {
              onClose();
              if (onCheckout) onCheckout();
            }}
            className="w-full py-3.5 rounded-full bg-[#1a1a21] hover:bg-black disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm font-semibold transition"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
