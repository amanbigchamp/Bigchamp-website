import api from './api';

export const cookeyAdminService = {
  getRounds: async (params = {}) => {
    const res = await api.get('/admin/cookey/rounds', { params });
    return res.data || res;
  },

  createRound: async (payload) => {
    const res = await api.post('/admin/cookey/rounds', payload);
    return res.data || res;
  },

  updateRound: async (roundId, payload) => {
    const res = await api.put(`/admin/cookey/rounds/${roundId}`, payload);
    return res.data || res;
  },

  toggleLive: async (roundId, targetLive) => {
    const params = typeof targetLive === 'boolean' ? { target_live: targetLive } : {};
    const res = await api.post(`/admin/cookey/rounds/${roundId}/toggle-live`, null, { params });
    return res.data || res;
  },

  getParticipants: async (roundId, params = {}) => {
    const res = await api.get(`/admin/cookey/rounds/${roundId}/participants`, { params });
    return res.data || res;
  },

  declareWinners: async (roundId, payload) => {
    const res = await api.post(`/admin/cookey/rounds/${roundId}/declare-winners`, payload);
    return res.data || res;
  },
};

export default cookeyAdminService;
