import api from './api';
import { paymentService } from './paymentService';

export const cookeyService = {
  getActiveRound: async () => {
    const res = await api.get('/cookey/active');
    return res.data || res;
  },

  buyCookey: async (roundId, paymentMethod = 'ONLINE_SIMULATION') => {
    const res = await api.post('/cookey/purchase', {
      round_id: roundId,
      payment_method: paymentMethod,
    });
    return res.data || res;
  },

  initiatePayment: async (roundId) => {
    const res = await api.post('/cookey/initiate', { round_id: roundId });
    return res.data || res;
  },

  verifyPayment: async (payload) => {
    const res = await api.post('/cookey/verify-payment', payload);
    return res.data || res;
  },

  getMyTickets: async (params = {}) => {
    const res = await api.get('/cookey/my-tickets', { params });
    return res.data || res;
  },

  /**
   * Complete Razorpay checkout flow for Cookey Lucky Draw purchase
   */
  async openRazorpayCheckout({ round, user, onSuccess, onError, onDismiss }) {
    try {
      const scriptReady = await paymentService.loadRazorpayScript();
      if (!scriptReady || !window.Razorpay) {
        throw new Error('Razorpay Checkout SDK failed to load. Please check your internet connection.');
      }

      // 1. Initiate order on backend
      const initRes = await cookeyService.initiatePayment(round.id);
      if (!initRes || !initRes.provider_order_id || !initRes.key_id) {
        throw new Error('Incomplete payment initialization response from server.');
      }

      // If simulated order for testing/fallback
      if (initRes.provider_order_id.startsWith('order_mock_')) {
        const verifyRes = await cookeyService.verifyPayment({
          round_id: round.id,
          order_id: initRes.order_id,
          provider_order_id: initRes.provider_order_id,
          provider_payment_id: `pay_mock_${Date.now()}`,
          provider_signature: 'signature_mock_valid',
        });
        if (onSuccess) onSuccess(verifyRes);
        return true;
      }

      const options = {
        key: initRes.key_id,
        amount: initRes.amount_paise,
        currency: initRes.currency || 'INR',
        name: 'BIGCHAMP Sports',
        description: `Cookey Lucky Draw Token - ${initRes.round_title || 'VIP Draw'}`,
        order_id: initRes.provider_order_id,
        prefill: {
          name: initRes.prefill?.name || user?.full_name || user?.name || '',
          email: initRes.prefill?.email || user?.email || '',
          contact: initRes.prefill?.contact || user?.mobile || '',
        },
        notes: {
          round_id: round.id,
          order_id: initRes.order_id,
          type: 'COOKEY_TOKEN',
        },
        theme: {
          color: '#f59e0b', // Amber/gold for Cookey
        },
        handler: async (response) => {
          try {
            const verifyRes = await cookeyService.verifyPayment({
              round_id: round.id,
              order_id: initRes.order_id,
              provider_order_id: response.razorpay_order_id,
              provider_payment_id: response.razorpay_payment_id,
              provider_signature: response.razorpay_signature,
            });
            if (onSuccess) onSuccess(verifyRes);
          } catch (vErr) {
            const msg = vErr.response?.data?.detail || 'Payment verification failed on server.';
            if (onError) onError(msg);
          }
        },
        modal: {
          ondismiss: () => {
            if (onDismiss) onDismiss();
          },
        },
      };

      const rzpInstance = new window.Razorpay(options);
      rzpInstance.on('payment.failed', (resp) => {
        const msg = resp.error?.description || 'Payment failed or cancelled';
        if (onError) onError(msg);
      });
      rzpInstance.open();
      return true;
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Failed to initiate Razorpay checkout.';
      if (onError) onError(msg);
      return false;
    }
  },
};

export default cookeyService;
