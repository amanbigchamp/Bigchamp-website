import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Package,
  CreditCard,
  Loader2,
  ShieldCheck,
  MapPin,
  ChevronDown,
  ChevronUp,
  Truck,
  Clock,
  XCircle,
  Receipt,
} from 'lucide-react';
import { orderApi, paymentApi } from '../services/apiClient';

function rupees(paise) {
  return `₹${Math.round((paise || 0) / 100).toLocaleString('en-IN')}`;
}

export default function OrdersPage({ user, onOpenAuth, onNavigate }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingOrderId, setPayingOrderId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [error, setError] = useState('');

  const loadOrders = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await orderApi.getMyOrders();
      const list = Array.isArray(data) ? data : data?.items || data?.orders || [];
      setOrders(list);
      if (list.length > 0) {
        const firstRef = list[0].id || list[0]._id || list[0].order_number;
        setExpandedId((prev) => prev || firstRef);
      }
    } catch (err) {
      setError(err.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [user]);

  const handlePayNow = async (order) => {
    const orderRef = order.id || order._id || order.order_number;
    setPayingOrderId(orderRef);
    setError('');
    try {
      const ready = await paymentApi.loadRazorpayScript();
      if (!ready || !window.Razorpay) throw new Error('Razorpay failed to load');
      const init = await paymentApi.createPaymentOrder(orderRef);

      const rzp = new window.Razorpay({
        key: init.key_id,
        amount: init.amount_paise,
        currency: init.currency || 'INR',
        name: 'BIGCHAMP Sports Commerce',
        description: `Order #${order.order_number}`,
        order_id: init.provider_order_id,
        prefill: {
          name: order.delivery_address?.full_name || user?.full_name || user?.name || '',
          email: user?.email || '',
          contact: order.delivery_address?.phone || user?.mobile || '',
        },
        theme: { color: '#1a1a21' },
        handler: async (res) => {
          await paymentApi.verifyPayment({
            order_id: orderRef,
            provider_order_id: res.razorpay_order_id,
            provider_payment_id: res.razorpay_payment_id,
            provider_signature: res.razorpay_signature,
          });
          setPayingOrderId(null);
          loadOrders();
        },
        modal: {
          ondismiss: () => setPayingOrderId(null),
        },
      });
      rzp.open();
    } catch (err) {
      setError(err.message || 'Could not initiate payment');
      setPayingOrderId(null);
    }
  };

  const handleCancelOrder = async (order) => {
    const orderRef = order.order_number || order.id;
    if (!window.confirm(`Cancel Order #${order.order_number}?`)) return;
    setCancellingId(orderRef);
    setError('');
    try {
      await orderApi.cancelOrder(orderRef, 'Cancelled by customer');
      await loadOrders();
    } catch (err) {
      setError(err.message || 'Could not cancel order');
    } finally {
      setCancellingId(null);
    }
  };

  if (!user) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-6 py-16 bg-white">
        <div className="max-w-md w-full rounded-3xl border border-gray-200 p-8 text-center">
          <ShieldCheck className="w-12 h-12 text-[#1a1a21] mx-auto mb-3" />
          <h2 className="font-display text-2xl font-bold text-[#1a1a21]">Sign In to View Orders</h2>
          <p className="text-xs text-gray-500 mt-2 mb-6">
            Access your Bigchamp order history, delivery details, and payment receipts.
          </p>
          <button
            onClick={onOpenAuth}
            className="w-full py-3 rounded-full bg-[#1a1a21] text-white text-sm font-semibold"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-white">
      <section className="bg-[#f6f8fb] border-b border-gray-100 py-6">
        <div className="max-w-[1140px] mx-auto px-6 flex items-center justify-between gap-4">
          <div>
            <button
              onClick={() => onNavigate('/shop')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[#1a1a21] mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Store
            </button>
            <h1 className="font-display text-2xl lg:text-3xl font-bold text-[#1a1a21]">
              My Orders &amp; Receipts
            </h1>
          </div>
          <span className="text-xs font-semibold text-gray-500">
            {orders.length} order(s)
          </span>
        </div>
      </section>

      <section className="max-w-[1140px] mx-auto px-6 py-8 space-y-5">
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-16 text-gray-500 text-sm gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading your orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 rounded-3xl bg-gray-50 border border-gray-100">
            <Package className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500 mb-4">You haven&apos;t placed any orders yet.</p>
            <button
              onClick={() => onNavigate('/shop')}
              className="px-6 py-2.5 rounded-full bg-[#1a1a21] text-white text-xs font-semibold"
            >
              Shop Now
            </button>
          </div>
        ) : (
          orders.map((ord) => {
            const ordRef = ord.id || ord._id || ord.order_number;
            const isOpen = expandedId === ordRef;
            const isPaid = ord.payment_status === 'PAID';
            const isCancelled = ord.order_status === 'CANCELLED';
            const canCancel =
              !isCancelled &&
              ['PENDING_PAYMENT', 'CONFIRMED', 'PROCESSING'].includes(ord.order_status);
            const addr = ord.delivery_address || {};
            const createdLabel = ord.created_at
              ? new Date(ord.created_at).toLocaleString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : '';

            return (
              <div
                key={ordRef}
                className="rounded-3xl border border-gray-200 bg-white overflow-hidden shadow-2xs"
              >
                {/* Order Summary Header */}
                <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#fafafa] border-b border-gray-100">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-display text-base sm:text-lg font-bold text-[#1a1a21]">
                        Order #{ord.order_number}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                          isPaid
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        Payment: {ord.payment_status}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                          isCancelled
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-gray-200 text-gray-800'
                        }`}
                      >
                        {ord.order_status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 flex items-center gap-2 flex-wrap">
                      <span>Placed on {createdLabel}</span>
                      <span>•</span>
                      <span>{ord.items?.length || 0} item(s)</span>
                      <span>•</span>
                      <span className="font-bold text-[#1a1a21]">
                        Total: {rupees(ord.final_payable_paise)}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    {!isPaid && !isCancelled && (
                      <button
                        onClick={() => handlePayNow(ord)}
                        disabled={payingOrderId === ordRef}
                        className="inline-flex items-center gap-1.5 bg-[#1a1a21] hover:bg-black text-white text-xs font-semibold px-4 py-2 rounded-full transition disabled:opacity-60"
                      >
                        {payingOrderId === ordRef ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CreditCard className="w-3.5 h-3.5" />
                        )}
                        Pay Now
                      </button>
                    )}

                    <button
                      onClick={() => setExpandedId(isOpen ? null : ordRef)}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-[#1a1a21] transition"
                    >
                      {isOpen ? 'Hide Details' : 'View Details'}
                      {isOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Complete Order Details */}
                {isOpen && (
                  <div className="p-5 sm:p-6 space-y-6">
                    {/* 1. Ordered Items */}
                    <div>
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-3">
                        Items Ordered
                      </h3>
                      <div className="divide-y divide-gray-100 rounded-2xl border border-gray-100 overflow-hidden">
                        {(ord.items || []).map((item, idx) => (
                          <div
                            key={`${item.product_id}-${idx}`}
                            className="p-3.5 flex items-center gap-3.5 bg-white"
                          >
                            <img
                              src={item.image || '/images/products/bc-sneaker-white.jpg'}
                              alt={item.name}
                              className="w-14 h-14 rounded-xl object-cover bg-gray-100 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs sm:text-sm font-semibold text-[#1a1a21] truncate">
                                {item.name}
                              </p>
                              <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-0.5 flex-wrap">
                                <span>{item.category}</span>
                                <span>•</span>
                                <span>
                                  {rupees(item.unit_price_paise)} × {item.qty}
                                </span>
                                {item.is_member_price && (
                                  <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">
                                    Member Price
                                  </span>
                                )}
                              </div>
                            </div>
                            <span className="font-display text-sm font-bold text-[#1a1a21] shrink-0">
                              {rupees(item.line_total_paise)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 2. Delivery Address & Price Breakdown */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {/* Delivery Address */}
                      <div className="rounded-2xl border border-gray-100 bg-[#fafafa] p-4 space-y-1.5">
                        <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5 mb-2">
                          <MapPin className="w-3.5 h-3.5" /> Delivery Address
                        </h4>
                        <p className="text-xs font-bold text-[#1a1a21]">{addr.full_name}</p>
                        <p className="text-xs text-gray-600">{addr.street_address}</p>
                        <p className="text-xs text-gray-600">
                          {[addr.city, addr.state, addr.pin_code].filter(Boolean).join(', ')}
                        </p>
                        {addr.phone && (
                          <p className="text-xs text-gray-500 pt-1">Mobile: {addr.phone}</p>
                        )}
                      </div>

                      {/* Price & Payment Breakdown */}
                      <div className="rounded-2xl border border-gray-100 bg-[#fafafa] p-4 space-y-2 text-xs">
                        <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5 mb-2">
                          <Receipt className="w-3.5 h-3.5" /> Payment Summary
                        </h4>
                        <div className="flex justify-between text-gray-600">
                          <span>Subtotal</span>
                          <span>{rupees(ord.subtotal_paise)}</span>
                        </div>
                        {ord.discount_paise > 0 && (
                          <div className="flex justify-between text-emerald-700">
                            <span>
                              Discount {ord.coupon_code ? `(${ord.coupon_code})` : ''}
                            </span>
                            <span>-{rupees(ord.discount_paise)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-gray-600">
                          <span>Delivery Charge</span>
                          <span>
                            {ord.delivery_charge_paise > 0
                              ? rupees(ord.delivery_charge_paise)
                              : 'Free'}
                          </span>
                        </div>
                        {ord.wallet_paid_paise > 0 && (
                          <div className="flex justify-between text-emerald-700">
                            <span>Paid via Wallet</span>
                            <span>-{rupees(ord.wallet_paid_paise)}</span>
                          </div>
                        )}
                        <div className="flex justify-between font-bold text-[#1a1a21] pt-2 border-t border-gray-200 text-sm">
                          <span>Total Payable</span>
                          <span>{rupees(ord.final_payable_paise)}</span>
                        </div>
                        <p className="text-[11px] text-gray-500 pt-1">
                          Payment Method: <span className="font-semibold">{ord.payment_method}</span>
                        </p>
                      </div>
                    </div>

                    {/* 3. Tracking & Status History */}
                    {(ord.tracking?.tracking_number || ord.status_history?.length > 0) && (
                      <div className="rounded-2xl border border-gray-100 bg-[#fafafa] p-4 space-y-3">
                        {ord.tracking?.tracking_number && (
                          <div className="flex items-center justify-between flex-wrap gap-2 text-xs pb-2 border-b border-gray-200">
                            <span className="flex items-center gap-1.5 font-semibold text-[#1a1a21]">
                              <Truck className="w-4 h-4 text-emerald-600" />
                              {ord.tracking.courier_name || 'Courier'}:{' '}
                              <code className="font-mono bg-white px-2 py-0.5 rounded border border-gray-200">
                                {ord.tracking.tracking_number}
                              </code>
                            </span>
                            {ord.tracking.tracking_url && (
                              <a
                                href={ord.tracking.tracking_url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs font-semibold text-sky-700 hover:underline"
                              >
                                Track Shipment →
                              </a>
                            )}
                          </div>
                        )}
                        {ord.status_history?.length > 0 && (
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5 mb-2">
                              <Clock className="w-3.5 h-3.5" /> Order Timeline
                            </p>
                            <div className="space-y-1.5">
                              {ord.status_history.map((h, i) => (
                                <div key={i} className="flex items-center justify-between text-xs text-gray-600">
                                  <span>
                                    <span className="font-semibold text-[#1a1a21]">{h.status}</span>
                                    {h.notes ? ` — ${h.notes}` : ''}
                                  </span>
                                  <span className="text-[11px] text-gray-400">
                                    {h.changed_at
                                      ? new Date(h.changed_at).toLocaleString('en-IN', {
                                          day: '2-digit',
                                          month: 'short',
                                          hour: '2-digit',
                                          minute: '2-digit',
                                        })
                                      : ''}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Cancel Action */}
                    {canCancel && (
                      <div className="flex justify-end">
                        <button
                          onClick={() => handleCancelOrder(ord)}
                          disabled={cancellingId === (ord.order_number || ord.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          {cancellingId === (ord.order_number || ord.id)
                            ? 'Cancelling...'
                            : 'Cancel Order'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
