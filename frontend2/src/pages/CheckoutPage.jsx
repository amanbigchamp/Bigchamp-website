import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Wallet,
  CheckCircle2,
  Loader2,
  AlertCircle,
  CreditCard,
} from 'lucide-react';
import { orderApi, couponApi, walletApi, paymentApi } from '../services/apiClient';

export default function CheckoutPage({
  items,
  user,
  vipActive,
  onClearCart,
  onOpenAuth,
  onNavigate,
}) {
  const [address, setAddress] = useState({
    full_name: user?.name || user?.full_name || '',
    phone: user?.mobile || '',
    street_address: '',
    city: '',
    state: '',
    pin_code: '',
    notes: '',
  });
  const [formErrors, setFormErrors] = useState({});

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');

  const [walletPaise, setWalletPaise] = useState(0);
  const [useWallet, setUseWallet] = useState(false);

  const [pendingOrder, setPendingOrder] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [idempotencyKey] = useState(
    () => `idem_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
  );

  useEffect(() => {
    paymentApi.loadRazorpayScript();
  }, []);

  useEffect(() => {
    if (user) {
      setAddress((prev) => ({
        ...prev,
        full_name: prev.full_name || user.name || user.full_name || '',
        phone: prev.phone || user.mobile || '',
      }));
      walletApi
        .getBalance()
        .then((res) => {
          const bal = res?.wallet?.balance_paise ?? res?.balance_paise ?? res?.wallet_balance_paise ?? 0;
          setWalletPaise(bal);
        })
        .catch(() => {});
    }
  }, [user]);

  const subtotalRupees = items.reduce((sum, it) => sum + it.price * it.qty, 0);
  const subtotalPaise = subtotalRupees * 100;
  const couponDiscountPaise = appliedCoupon?.discount_paise || 0;
  const afterCouponPaise = Math.max(0, subtotalPaise - couponDiscountPaise);
  const walletUsedPaise = useWallet ? Math.min(walletPaise, afterCouponPaise) : 0;
  const finalPayablePaise = Math.max(0, afterCouponPaise - walletUsedPaise);

  const handleApplyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    setCouponLoading(true);
    setCouponError('');
    try {
      const res = await couponApi.validate({
        code,
        items: items.map((i) => ({
          product_id: i.id,
          category: i.brand || 'GENERAL',
          price_paise: i.price * 100,
          qty: i.qty,
        })),
        subtotal_paise: subtotalPaise,
      });
      if (res.valid) {
        setAppliedCoupon({
          code: res.code,
          discount_paise: res.discount_paise,
          savings_text: res.savings_text,
        });
      } else {
        setAppliedCoupon(null);
        setCouponError(res.reason || res.message || 'Coupon not applicable');
      }
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err.message || 'Failed to validate coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const validate = () => {
    const errs = {};
    if (!address.full_name.trim()) errs.full_name = 'Full name is required';
    if (!address.phone.trim() || address.phone.trim().length < 10)
      errs.phone = 'Valid 10-digit mobile number required';
    if (!address.street_address.trim()) errs.street_address = 'Street address is required';
    if (!address.city.trim()) errs.city = 'City is required';
    if (!address.state.trim()) errs.state = 'State is required';
    if (!address.pin_code.trim() || address.pin_code.trim().length < 4)
      errs.pin_code = 'Valid PIN code required';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const launchRazorpay = async (order) => {
    const scriptReady = await paymentApi.loadRazorpayScript();
    if (!scriptReady || !window.Razorpay) {
      throw new Error('Razorpay script failed to load. Check your connection.');
    }

    const orderRef = order.id || order.order_number;
    const init = await paymentApi.createPaymentOrder(orderRef);

    if (!init?.provider_order_id || !init?.key_id) {
      throw new Error('Incomplete payment initialization details from server.');
    }

    const options = {
      key: init.key_id,
      amount: init.amount_paise,
      currency: init.currency || 'INR',
      name: 'BIGCHAMP Sports Commerce',
      description: `Order #${order.order_number}`,
      order_id: init.provider_order_id,
      prefill: {
        name: address.full_name.trim() || user?.name || '',
        email: user?.email || '',
        contact: address.phone.trim() || user?.mobile || '',
      },
      theme: { color: '#1a1a21' },
      handler: async (response) => {
        try {
          await paymentApi.verifyPayment({
            order_id: orderRef,
            provider_order_id: response.razorpay_order_id,
            provider_payment_id: response.razorpay_payment_id,
            provider_signature: response.razorpay_signature,
          });
          onClearCart();
          setConfirmedOrder(order);
          setSubmitting(false);
        } catch (vErr) {
          setSubmitting(false);
          setError(vErr.message || 'Payment verification failed on server.');
        }
      },
      modal: {
        ondismiss: async () => {
          try {
            await paymentApi.cancelPayment({
              order_id: order.order_number,
              provider_order_id: init.provider_order_id,
              reason: 'Customer dismissed payment window',
            });
          } catch {}
          setSubmitting(false);
          setError(
            `Payment window closed for Order #${order.order_number}. You can retry payment below.`
          );
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setError('');
    try {
      let order = pendingOrder;
      if (!order) {
        order = await orderApi.createOrder({
          items: items.map((i) => ({
            product_id: i.id,
            qty: i.qty,
          })),
          delivery_address: {
            full_name: address.full_name.trim(),
            phone: address.phone.trim(),
            street_address: address.street_address.trim(),
            city: address.city.trim(),
            state: address.state.trim(),
            pin_code: address.pin_code.trim(),
          },
          coupon_code: appliedCoupon?.code || null,
          use_wallet: useWallet && walletPaise > 0,
          idempotency_key: idempotencyKey,
          notes: address.notes.trim() || null,
        });
        setPendingOrder(order);
      }

      if (
        order.payment_status === 'PAID' ||
        order.order_status === 'CONFIRMED' ||
        (order.payment_method === 'WALLET' && (order.remaining_payable_paise ?? 0) === 0)
      ) {
        onClearCart();
        setConfirmedOrder(order);
        setSubmitting(false);
        return;
      }

      await launchRazorpay(order);
    } catch (err) {
      setError(err.message || 'Failed to place order. Please try again.');
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-6 py-16 bg-white">
        <div className="max-w-md w-full rounded-3xl border border-gray-200 p-8 text-center shadow-lg">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#1a1a21]">
            Order Confirmed &amp; Paid!
          </h2>
          <p className="text-xs text-gray-500 mt-2">
            Order <span className="font-bold text-[#1a1a21]">#{confirmedOrder.order_number}</span> has been placed successfully.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              onClick={() => onNavigate('/orders')}
              className="w-full py-3 rounded-full bg-[#1a1a21] hover:bg-black text-white text-xs font-semibold transition"
            >
              View My Orders
            </button>
            <button
              onClick={() => onNavigate('/shop')}
              className="w-full py-3 rounded-full border border-gray-200 text-[#1a1a21] text-xs font-semibold hover:bg-gray-50 transition"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-6 py-16 bg-white">
        <div className="max-w-md w-full rounded-3xl border border-gray-200 p-8 text-center shadow-sm">
          <ShieldCheck className="w-12 h-12 text-[#1a1a21] mx-auto mb-3" />
          <h2 className="font-display text-2xl font-bold text-[#1a1a21]">
            Sign in to Complete Checkout
          </h2>
          <p className="text-xs text-gray-500 mt-2 mb-6">
            Sign in or create your free Bigchamp account to place orders and pay securely via Razorpay.
          </p>
          <button
            onClick={onOpenAuth}
            className="w-full py-3 rounded-full bg-[#1a1a21] hover:bg-black text-white text-sm font-semibold transition"
          >
            Sign In / Create Account
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-6 py-16 bg-white">
        <div className="max-w-md w-full rounded-3xl border border-gray-200 p-8 text-center shadow-sm">
          <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h2 className="font-display text-2xl font-bold text-[#1a1a21]">Your Cart is Empty</h2>
          <p className="text-xs text-gray-500 mt-2 mb-6">
            Add products from the Bigchamp Store before checking out.
          </p>
          <button
            onClick={() => onNavigate('/shop')}
            className="px-6 py-3 rounded-full bg-[#1a1a21] text-white text-xs font-semibold"
          >
            Explore Store
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-white">
      <section className="bg-[#f6f8fb] border-b border-gray-100 py-5">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <button
              onClick={() => onNavigate('/shop')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[#1a1a21] mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Store
            </button>
            <h1 className="font-display text-2xl lg:text-3xl font-bold text-[#1a1a21]">
              Secure Checkout
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3.5 py-1.5 rounded-full">
            <ShieldCheck className="w-4 h-4" /> Razorpay Secured
          </span>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-6 py-10">
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-xs text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">{error}</p>
              {pendingOrder && (
                <button
                  type="button"
                  onClick={() => launchRazorpay(pendingOrder)}
                  className="mt-2 inline-flex items-center gap-1.5 bg-[#1a1a21] text-white px-4 py-1.5 rounded-full text-xs font-semibold"
                >
                  Retry Payment
                </button>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Delivery Address */}
          <div className="lg:col-span-7 rounded-3xl border border-gray-200 p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-xl font-bold text-[#1a1a21]">
              Delivery Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Full Name</label>
                <input
                  type="text"
                  value={address.full_name}
                  onChange={(e) => setAddress({ ...address, full_name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1a1a21]"
                />
                {formErrors.full_name && <p className="text-[11px] text-rose-600 mt-1">{formErrors.full_name}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Mobile Number</label>
                <input
                  type="tel"
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  placeholder="10-digit mobile"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1a1a21]"
                />
                {formErrors.phone && <p className="text-[11px] text-rose-600 mt-1">{formErrors.phone}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Street Address / Hostel / Academy</label>
              <input
                type="text"
                value={address.street_address}
                onChange={(e) => setAddress({ ...address, street_address: e.target.value })}
                placeholder="House no, street, landmark"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1a1a21]"
              />
              {formErrors.street_address && <p className="text-[11px] text-rose-600 mt-1">{formErrors.street_address}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">City</label>
                <input
                  type="text"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1a1a21]"
                />
                {formErrors.city && <p className="text-[11px] text-rose-600 mt-1">{formErrors.city}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">State</label>
                <input
                  type="text"
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1a1a21]"
                />
                {formErrors.state && <p className="text-[11px] text-rose-600 mt-1">{formErrors.state}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">PIN Code</label>
                <input
                  type="text"
                  value={address.pin_code}
                  onChange={(e) => setAddress({ ...address, pin_code: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1a1a21]"
                />
                {formErrors.pin_code && <p className="text-[11px] text-rose-600 mt-1">{formErrors.pin_code}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Order Notes (Optional)</label>
              <input
                type="text"
                value={address.notes}
                onChange={(e) => setAddress({ ...address, notes: e.target.value })}
                placeholder="Size preference or delivery instructions"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#1a1a21]"
              />
            </div>
          </div>

          {/* Right: Order Summary & Payment */}
          <div className="lg:col-span-5 rounded-3xl border border-gray-200 bg-[#fafafa] p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-xl font-bold text-[#1a1a21]">
              Order Summary ({items.reduce((s, i) => s + i.qty, 0)})
            </h2>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {items.map((it) => (
                <div key={it.id} className="flex items-center gap-3">
                  <img src={it.image} alt={it.title} className="w-12 h-12 rounded-xl object-cover bg-white border border-gray-100" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#1a1a21] truncate">{it.title}</p>
                    <p className="text-[11px] text-gray-500">Qty: {it.qty}</p>
                  </div>
                  <span className="text-xs font-bold text-[#1a1a21]">
                    ₹{(it.price * it.qty).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div className="pt-3 border-t border-gray-200">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Coupon code"
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-200 bg-white text-xs uppercase focus:outline-none focus:border-[#1a1a21]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={couponLoading}
                  className="px-4 py-2 rounded-xl bg-[#1a1a21] text-white text-xs font-semibold"
                >
                  {couponLoading ? '...' : 'Apply'}
                </button>
              </div>
              {couponError && <p className="text-[11px] text-rose-600 mt-1">{couponError}</p>}
              {appliedCoupon && (
                <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                  Coupon {appliedCoupon.code} applied (-₹{Math.round(couponDiscountPaise / 100)})
                </p>
              )}
            </div>

            {/* Wallet */}
            {walletPaise > 0 && (
              <label className="flex items-center justify-between p-3 rounded-xl bg-white border border-gray-200 cursor-pointer text-xs">
                <span className="flex items-center gap-2 font-semibold text-[#1a1a21]">
                  <Wallet className="w-4 h-4 text-emerald-600" />
                  Use Wallet (₹{Math.round(walletPaise / 100)} available)
                </span>
                <input
                  type="checkbox"
                  checked={useWallet}
                  onChange={(e) => setUseWallet(e.target.checked)}
                  className="accent-[#1a1a21]"
                />
              </label>
            )}

            {/* Totals */}
            <div className="space-y-2 pt-3 border-t border-gray-200 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{subtotalRupees.toLocaleString('en-IN')}</span>
              </div>
              {couponDiscountPaise > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon Discount</span>
                  <span>-₹{Math.round(couponDiscountPaise / 100).toLocaleString('en-IN')}</span>
                </div>
              )}
              {walletUsedPaise > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Wallet Credit</span>
                  <span>-₹{Math.round(walletUsedPaise / 100).toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-[#1a1a21] pt-2 border-t border-gray-200">
                <span>Total Payable</span>
                <span>₹{Math.round(finalPayablePaise / 100).toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-full bg-[#1a1a21] hover:bg-black text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CreditCard className="w-4 h-4" />
              )}
              {finalPayablePaise === 0
                ? 'Confirm Order (Wallet)'
                : `Pay ₹${Math.round(finalPayablePaise / 100).toLocaleString('en-IN')} with Razorpay`}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
