import api from './api';

export const claimService = {
  /**
   * Get all published claim campaigns and customer eligibility for each
   */
  async getCampaigns() {
    const res = await api.get('/wallet/claim/campaigns');
    return res.data;
  },

  /**
   * Check customer periodic reward eligibility, cooldown, and claim amount
   */
  async getEligibility() {
    const res = await api.get('/wallet/claim/eligibility');
    return res.data;
  },

  /**
   * Execute eligible reward claim
   * @param {{ idempotency_key?: string }} payload
   */
  async executeClaim(payload = {}) {
    const res = await api.post('/wallet/claim', payload);
    return res.data;
  },

  /**
   * Get customer paginated claim history
   * @param {{ skip?: number, limit?: number }} params
   */
  async getClaimHistory(params = {}) {
    const res = await api.get('/wallet/claim/history', { params });
    return res.data;
  },
};

export default claimService;

