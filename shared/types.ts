export interface Studio {
  id: number;
  name: string;
  description: string;
  area: number;
  facilities: string[];
  basePrice: number;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface PricingTier {
  id: number;
  name: string;
  minHours: number;
  maxHours: number | null;
  pricePerHour: number;
  createdAt: string;
}

export interface ScenePlan {
  id: number;
  name: string;
  description: string;
  studioId: number;
  thumbnail: string;
  style: string;
  extraFee: number;
}

export interface Booking {
  id: number;
  studioId: number;
  photographerName: string;
  photographerPhone: string;
  startTime: string;
  endTime: string;
  totalHours: number;
  scenePlanId: number | null;
  mergedFrom: number[];
  isMerged: boolean;
  status: 'booked' | 'cancelled' | 'completed' | 'merged_into_booking';
  createdAt: string;
}

export interface TierBreakdownItem {
  tierName: string;
  hours: number;
  pricePerHour: number;
  subtotal: number;
}

export interface NextTierInfo {
  name: string;
  neededHours: number;
  savings: number;
}

export interface Bill {
  id: number;
  bookingId: number;
  bookingNumber: string;
  studioName: string;
  photographerName: string;
  startTime: string;
  endTime: string;
  totalHours: number;
  tierBreakdown: TierBreakdownItem[];
  scenePlanFee: number;
  totalAmount: number;
  nearNextTier: boolean;
  nextTierInfo: NextTierInfo | null;
  status: 'unpaid' | 'paid' | 'cancelled';
  createdAt: string;
}

export interface PriceCalculationRequest {
  totalHours: number;
  scenePlanId?: number | null;
}

export interface PriceCalculationResult {
  tierBreakdown: TierBreakdownItem[];
  scenePlanFee: number;
  totalAmount: number;
  nearNextTier: boolean;
  nextTierInfo: NextTierInfo | null;
}

export interface CreateBookingRequest {
  studioId: number;
  photographerName: string;
  photographerPhone: string;
  startTime: string;
  endTime: string;
  scenePlanId?: number | null;
}

export interface DashboardStats {
  todayBookings: number;
  todayRevenue: number;
  studioUtilization: number;
  totalBills: number;
}
