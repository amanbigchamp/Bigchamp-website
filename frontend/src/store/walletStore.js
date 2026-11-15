import { create } from 'zustand';
import walletService from '../services/walletService';

export const useWalletStore = create((set, get) => ({
  wallet: null,
  summary: null,
  balancePaise: 0,
  balanceRupees: '0.00',
  isLoading: false,
  error: null,

  fetchWallet: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await walletService.getMyWallet();
      const paise = data?.wallet?.balance_paise ?? 0;
      set({
        summary: data,
        wallet: data?.wallet || null,
        balancePaise: paise,
        balanceRupees: (paise / 100).toFixed(2),
        isLoading: false,
      });
      return data;
    } catch (err) {
      set({
        isLoading: false,
        error: err.response?.data?.detail || 'Failed to fetch wallet',
      });
      return null;
    }
  },

  reset: () => {
    set({
      wallet: null,
      summary: null,
      balancePaise: 0,
      balanceRupees: '0.00',
      isLoading: false,
      error: null,
    });
  },
}));

export default useWalletStore;

