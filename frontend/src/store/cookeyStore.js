import { create } from 'zustand';
import cookeyService from '../services/cookeyService';

export const useCookeyStore = create((set, get) => ({
  activeRound: null,
  isLive: false,
  hasMembership: false,
  hasPurchased: false,
  userTicket: null,
  isLoading: false,
  lastCheckedAt: null,

  fetchActiveRound: async () => {
    set({ isLoading: true });
    try {
      const data = await cookeyService.getActiveRound();
      set({
        activeRound: data?.round || null,
        isLive: Boolean(data?.is_live),
        hasMembership: Boolean(data?.has_membership),
        hasPurchased: Boolean(data?.has_purchased),
        userTicket: data?.user_ticket || null,
        isLoading: false,
        lastCheckedAt: Date.now(),
      });
      return data;
    } catch (err) {
      set({ isLoading: false });
      return null;
    }
  },

  reset: () => {
    set({
      activeRound: null,
      isLive: false,
      hasMembership: false,
      hasPurchased: false,
      userTicket: null,
      isLoading: false,
      lastCheckedAt: null,
    });
  },
}));

export default useCookeyStore;
