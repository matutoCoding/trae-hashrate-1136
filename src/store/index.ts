import { create } from 'zustand';
import { api } from '../utils/api';
import type {
  Studio,
  PricingTier,
  ScenePlan,
  Booking,
  Bill,
  DashboardStats,
} from '../../shared/types';

interface AppState {
  studios: Studio[];
  tiers: PricingTier[];
  scenePlans: ScenePlan[];
  bookings: Booking[];
  bills: Bill[];
  stats: DashboardStats;
  loading: boolean;
  error: string | null;

  fetchAll: () => Promise<void>;
  fetchStudios: () => Promise<void>;
  fetchTiers: () => Promise<void>;
  fetchScenePlans: () => Promise<void>;
  fetchBookings: () => Promise<void>;
  fetchBills: () => Promise<void>;
  fetchStats: () => Promise<void>;

  addStudio: (data: Partial<Studio>) => Promise<void>;
  updateStudio: (id: number, data: Partial<Studio>) => Promise<void>;
  deleteStudio: (id: number) => Promise<void>;

  addTier: (data: Partial<PricingTier>) => Promise<void>;
  updateTier: (id: number, data: Partial<PricingTier>) => Promise<void>;
  deleteTier: (id: number) => Promise<void>;

  addScenePlan: (data: Partial<ScenePlan>) => Promise<void>;
  updateScenePlan: (id: number, data: Partial<ScenePlan>) => Promise<void>;
  deleteScenePlan: (id: number) => Promise<void>;

  createBooking: (data: any) => Promise<{ booking: Booking; bill: Bill; merged: boolean }>;
  cancelBooking: (id: number) => Promise<void>;

  payBill: (id: number) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  studios: [],
  tiers: [],
  scenePlans: [],
  bookings: [],
  bills: [],
  stats: {
    todayBookings: 0,
    todayRevenue: 0,
    studioUtilization: 0,
    totalBills: 0,
  },
  loading: false,
  error: null,

  fetchAll: async () => {
    set({ loading: true });
    try {
      await Promise.all([
        get().fetchStudios(),
        get().fetchTiers(),
        get().fetchScenePlans(),
        get().fetchBookings(),
        get().fetchBills(),
        get().fetchStats(),
      ]);
    } finally {
      set({ loading: false });
    }
  },

  fetchStudios: async () => {
    const data = await api.studios.list();
    set({ studios: data });
  },

  fetchTiers: async () => {
    const data = await api.pricing.listTiers();
    set({ tiers: data });
  },

  fetchScenePlans: async () => {
    const data = await api.scenePlans.list();
    set({ scenePlans: data });
  },

  fetchBookings: async () => {
    const data = await api.bookings.list();
    set({ bookings: data });
  },

  fetchBills: async () => {
    const data = await api.bills.list();
    set({ bills: data });
  },

  fetchStats: async () => {
    const data = await api.bills.stats();
    set({ stats: data });
  },

  addStudio: async (data) => {
    await api.studios.create(data);
    await get().fetchStudios();
  },

  updateStudio: async (id, data) => {
    await api.studios.update(id, data);
    await get().fetchStudios();
  },

  deleteStudio: async (id) => {
    await api.studios.delete(id);
    await get().fetchStudios();
  },

  addTier: async (data) => {
    await api.pricing.createTier(data);
    await get().fetchTiers();
  },

  updateTier: async (id, data) => {
    await api.pricing.updateTier(id, data);
    await get().fetchTiers();
  },

  deleteTier: async (id) => {
    await api.pricing.deleteTier(id);
    await get().fetchTiers();
  },

  addScenePlan: async (data) => {
    await api.scenePlans.create(data);
    await get().fetchScenePlans();
  },

  updateScenePlan: async (id, data) => {
    await api.scenePlans.update(id, data);
    await get().fetchScenePlans();
  },

  deleteScenePlan: async (id) => {
    await api.scenePlans.delete(id);
    await get().fetchScenePlans();
  },

  createBooking: async (data) => {
    const result = await api.bookings.create(data);
    await get().fetchBookings();
    await get().fetchBills();
    await get().fetchStats();
    return result;
  },

  cancelBooking: async (id) => {
    await api.bookings.cancel(id);
    await get().fetchBookings();
    await get().fetchBills();
    await get().fetchStats();
  },

  payBill: async (id) => {
    await api.bills.pay(id);
    await get().fetchBills();
    await get().fetchStats();
  },
}));
