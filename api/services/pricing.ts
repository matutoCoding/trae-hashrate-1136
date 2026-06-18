import db from '../db.js';
import type { PricingTier, PriceCalculationResult, TierBreakdownItem, NextTierInfo } from '../../shared/types.js';

export function getAllPricingTiers(): PricingTier[] {
  const rows = db
    .prepare(
      `SELECT id, name, min_hours as minHours, max_hours as maxHours, 
              price_per_hour as pricePerHour, created_at as createdAt 
       FROM pricing_tiers ORDER BY min_hours ASC`,
    )
    .all() as PricingTier[];
  return rows.map((r) => ({ ...r, maxHours: r.maxHours ?? null }));
}

export function getPricingTierById(id: number): PricingTier | null {
  const row = db
    .prepare(
      `SELECT id, name, min_hours as minHours, max_hours as maxHours, 
              price_per_hour as pricePerHour, created_at as createdAt 
       FROM pricing_tiers WHERE id = ?`,
    )
    .get(id) as PricingTier | undefined;
  if (!row) return null;
  return { ...row, maxHours: row.maxHours ?? null };
}

export function createPricingTier(data: {
  name: string;
  minHours: number;
  maxHours: number | null;
  pricePerHour: number;
}): PricingTier {
  const result = db
    .prepare(
      `INSERT INTO pricing_tiers (name, min_hours, max_hours, price_per_hour) 
       VALUES (?, ?, ?, ?)`,
    )
    .run(data.name, data.minHours, data.maxHours, data.pricePerHour);
  return getPricingTierById(result.lastInsertRowid as number)!;
}

export function updatePricingTier(
  id: number,
  data: {
    name?: string;
    minHours?: number;
    maxHours?: number | null;
    pricePerHour?: number;
  },
): PricingTier | null {
  const existing = getPricingTierById(id);
  if (!existing) return null;

  const merged = { ...existing, ...data };
  db.prepare(
    `UPDATE pricing_tiers SET name = ?, min_hours = ?, max_hours = ?, price_per_hour = ? WHERE id = ?`,
  ).run(merged.name, merged.minHours, merged.maxHours, merged.pricePerHour, id);

  return getPricingTierById(id);
}

export function deletePricingTier(id: number): boolean {
  const result = db.prepare('DELETE FROM pricing_tiers WHERE id = ?').run(id);
  return result.changes > 0;
}

export function calculatePrice(totalHours: number, scenePlanFee: number = 0): PriceCalculationResult {
  const tiers = getAllPricingTiers();
  if (tiers.length === 0) {
    return {
      tierBreakdown: [],
      scenePlanFee,
      totalAmount: scenePlanFee,
      nearNextTier: false,
      nextTierInfo: null,
    };
  }

  const tierBreakdown: TierBreakdownItem[] = [];
  let remainingHours = totalHours;
  let baseTotal = 0;

  for (let i = 0; i < tiers.length; i++) {
    const tier = tiers[i];
    const nextTier = tiers[i + 1];

    const tierStart = tier.minHours;
    const tierEnd = tier.maxHours ?? Infinity;
    const tierSpan = tierEnd - tierStart;

    if (remainingHours <= 0) break;

    if (totalHours <= tierStart) continue;

    const hoursInThisTier = Math.min(remainingHours, totalHours > tierEnd ? tierSpan : totalHours - tierStart);

    if (hoursInThisTier > 0) {
      const subtotal = hoursInThisTier * tier.pricePerHour;
      tierBreakdown.push({
        tierName: tier.name,
        hours: hoursInThisTier,
        pricePerHour: tier.pricePerHour,
        subtotal,
      });
      baseTotal += subtotal;
      remainingHours -= hoursInThisTier;
    }

    if (!nextTier) break;
    if (totalHours <= tierEnd) break;
  }

  let nearNextTier = false;
  let nextTierInfo: NextTierInfo | null = null;

  for (let i = 0; i < tiers.length; i++) {
    const tier = tiers[i];
    if (totalHours > tier.minHours && (tier.maxHours === null || totalHours < tier.maxHours)) {
      const nextTier = tiers[i + 1];
      if (nextTier) {
        const neededHours = nextTier.minHours - totalHours;
        if (neededHours > 0 && neededHours <= 1) {
          const currentRate = tier.pricePerHour;
          const nextRate = nextTier.pricePerHour;
          const savingsPerHour = currentRate - nextRate;
          const estimatedSavings = savingsPerHour > 0 ? savingsPerHour * 2 : 0;
          nearNextTier = true;
          nextTierInfo = {
            name: nextTier.name,
            neededHours,
            savings: estimatedSavings,
          };
        }
      }
      break;
    }
  }

  const totalAmount = baseTotal + scenePlanFee;

  return {
    tierBreakdown,
    scenePlanFee,
    totalAmount,
    nearNextTier,
    nextTierInfo,
  };
}
