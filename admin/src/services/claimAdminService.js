import api from './api';

export const claimAdminService = {
  getConfig: async () => {
    const res = await api.get('/admin/wallet/claim/config');
    return res.data || res;
  },

  updateConfig: async (configData) => {
    const res = await api.put('/admin/wallet/claim/config', configData);
    return res.data || res;
  },

  toggleProgram: async (enabled, reason) => {
    const payload = {};
    if (typeof enabled === 'boolean') payload.enabled = enabled;
    if (reason) payload.reason = reason;
    const res = await api.post('/admin/wallet/claim/toggle', payload);
    return res.data || res;
  },

  getAnalytics: async () => {
    const res = await api.get('/admin/wallet/claim/analytics');
    return res.data || res;
  },

  getTransactions: async (params = {}) => {
    const res = await api.get('/admin/wallet/claim/transactions', { params });
    return res.data || res;
  },

  getCustomerStates: async (params = {}) => {
    const res = await api.get('/admin/wallet/claim/customers', { params });
    return res.data || res;
  },
};

export default claimAdminService;

