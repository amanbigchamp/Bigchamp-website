import { create } from 'zustand';
import claimService from '../services/claimService';

export const useClaimStore = create((set, get) => ({
  campaigns: [],
  eligibility: null,
  hasUnclaimedReward: false,
  isLoading: false,
  lastCheckedAt: null,

  fetchCampaignsAndEligibility: async () => {
    set({ isLoading: true });
    try {
      const campaigns = await claimService.getCampaigns();
      const primaryEligibility = campaigns && campaigns.length > 0 ? campaigns[0] : null;
      const hasUnclaimed = Boolean(primaryEligibility?.is_eligible);

      set({
        campaigns: campaigns || [],
        eligibility: primaryEligibility,
        hasUnclaimedReward: hasUnclaimed,
        isLoading: false,
        lastCheckedAt: Date.now(),
      });
      return { campaigns, eligibility: primaryEligibility, hasUnclaimed };
    } catch (err) {
      set({ isLoading: false });
      return null;
    }
  },

  checkEligibilitySilently: async () => {
    try {
      const eligibility = await claimService.getEligibility();
      const hasUnclaimed = Boolean(eligibility?.is_eligible);
      set({
        eligibility,
        hasUnclaimedReward: hasUnclaimed,
        lastCheckedAt: Date.now(),
      });
      return hasUnclaimed;
    } catch (err) {
      return false;
    }
  },

  reset: () => {
    set({
      campaigns: [],
      eligibility: null,
      hasUnclaimedReward: false,
      isLoading: false,
      lastCheckedAt: null,
    });
  },
}));

export default useClaimStore;

