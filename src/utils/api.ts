import type {
  Studio,
  PricingTier,
  ScenePlan,
  Booking,
  Bill,
  PriceCalculationRequest,
  PriceCalculationResult,
  CreateBookingRequest,
  DashboardStats,
} from '../../shared/types';

const API_BASE = '/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as any).error || `请求失败 (${res.status})`);
  }

  return res.json();
}

export const api = {
  studios: {
    list: () => request<Studio[]>('/studios'),
    create: (data: Partial<Studio>) => request<Studio>('/studios', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Studio>) =>
      request<Studio>(`/studios/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<{ success: boolean }>(`/studios/${id}`, { method: 'DELETE' }),
  },

  pricing: {
    listTiers: () => request<PricingTier[]>('/pricing/tiers'),
    createTier: (data: Partial<PricingTier>) =>
      request<PricingTier>('/pricing/tiers', { method: 'POST', body: JSON.stringify(data) }),
    updateTier: (id: number, data: Partial<PricingTier>) =>
      request<PricingTier>(`/pricing/tiers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteTier: (id: number) =>
      request<{ success: boolean }>(`/pricing/tiers/${id}`, { method: 'DELETE' }),
    calculate: (data: PriceCalculationRequest) =>
      request<PriceCalculationResult>('/pricing/calculate', { method: 'POST', body: JSON.stringify(data) }),
  },

  scenePlans: {
    list: () => request<ScenePlan[]>('/scene-plans'),
    create: (data: Partial<ScenePlan>) =>
      request<ScenePlan>('/scene-plans', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: Partial<ScenePlan>) =>
      request<ScenePlan>(`/scene-plans/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) =>
      request<{ success: boolean }>(`/scene-plans/${id}`, { method: 'DELETE' }),
  },

  bookings: {
    list: () => request<Booking[]>('/bookings'),
    create: (data: CreateBookingRequest) =>
      request<{ booking: Booking; bill: Bill; merged: boolean }>('/bookings', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    cancel: (id: number) =>
      request<{ cancelled: boolean; splitBookings: Booking[]; splitBills: Bill[] }>(`/bookings/${id}`, {
        method: 'DELETE',
      }),
  },

  bills: {
    list: () => request<Bill[]>('/bills'),
    stats: () => request<DashboardStats>('/bills/stats'),
    get: (id: number) => request<Bill>(`/bills/${id}`),
    pay: (id: number) => request<Bill>(`/bills/${id}/pay`, { method: 'POST' }),
  },
};
