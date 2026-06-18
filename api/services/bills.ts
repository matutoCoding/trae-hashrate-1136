import db from '../db.js';
import type { Bill, DashboardStats } from '../../shared/types.js';
import { calculatePrice } from './pricing.js';

interface RawBill {
  id: number;
  booking_id: number;
  booking_number: string;
  studio_name: string;
  photographer_name: string;
  start_time: string;
  end_time: string;
  total_hours: number;
  tier_breakdown: string;
  scene_plan_fee: number;
  total_amount: number;
  near_next_tier: number;
  next_tier_info: string;
  status: string;
  created_at: string;
}

function rowToBill(row: RawBill): Bill {
  return {
    id: row.id,
    bookingId: row.booking_id,
    bookingNumber: row.booking_number,
    studioName: row.studio_name,
    photographerName: row.photographer_name,
    startTime: row.start_time,
    endTime: row.end_time,
    totalHours: row.total_hours,
    tierBreakdown: JSON.parse(row.tier_breakdown || '[]'),
    scenePlanFee: row.scene_plan_fee,
    totalAmount: row.total_amount,
    nearNextTier: !!row.near_next_tier,
    nextTierInfo: row.next_tier_info ? JSON.parse(row.next_tier_info) : null,
    status: row.status as any,
    createdAt: row.created_at,
  };
}

function generateBookingNumber(): string {
  const now = new Date();
  const datePart = now.getFullYear().toString() +
    (now.getMonth() + 1).toString().padStart(2, '0') +
    now.getDate().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 9000 + 1000);
  return `BL${datePart}${random}`;
}

export function generateBill(bookingId: number) {
  const booking = db
    .prepare(
      `SELECT b.*, s.name as studio_name, sp.extra_fee as scene_plan_extra_fee
       FROM bookings b
       LEFT JOIN studios s ON b.studio_id = s.id
       LEFT JOIN scene_plans sp ON b.scene_plan_id = sp.id
       WHERE b.id = ?`,
    )
    .get(bookingId) as any;

  if (!booking) throw new Error('预约不存在');

  const scenePlanFee = booking.scene_plan_extra_fee || 0;
  const priceResult = calculatePrice(booking.total_hours, scenePlanFee);

  const existingBill = db.prepare('SELECT id FROM bills WHERE booking_id = ?').get(bookingId) as any;
  if (existingBill) {
    db.prepare(
      `UPDATE bills SET 
        studio_name = ?, photographer_name = ?, start_time = ?, end_time = ?,
        total_hours = ?, tier_breakdown = ?, scene_plan_fee = ?, total_amount = ?,
        near_next_tier = ?, next_tier_info = ?, status = 'unpaid'
       WHERE id = ?`,
    ).run(
      booking.studio_name,
      booking.photographer_name,
      booking.start_time,
      booking.end_time,
      booking.total_hours,
      JSON.stringify(priceResult.tierBreakdown),
      priceResult.scenePlanFee,
      priceResult.totalAmount,
      priceResult.nearNextTier ? 1 : 0,
      priceResult.nextTierInfo ? JSON.stringify(priceResult.nextTierInfo) : null,
      existingBill.id,
    );
    return getBillById(existingBill.id);
  }

  const bookingNumber = generateBookingNumber();
  const result = db
    .prepare(
      `INSERT INTO bills (booking_id, booking_number, studio_name, photographer_name,
                          start_time, end_time, total_hours, tier_breakdown, scene_plan_fee,
                          total_amount, near_next_tier, next_tier_info, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'unpaid')`,
    )
    .run(
      bookingId,
      bookingNumber,
      booking.studio_name,
      booking.photographer_name,
      booking.start_time,
      booking.end_time,
      booking.total_hours,
      JSON.stringify(priceResult.tierBreakdown),
      priceResult.scenePlanFee,
      priceResult.totalAmount,
      priceResult.nearNextTier ? 1 : 0,
      priceResult.nextTierInfo ? JSON.stringify(priceResult.nextTierInfo) : null,
    );

  return getBillById(result.lastInsertRowid as number);
}

export function getAllBills(): Bill[] {
  const rows = db
    .prepare('SELECT * FROM bills ORDER BY created_at DESC')
    .all() as RawBill[];
  return rows.map(rowToBill);
}

export function getBillById(id: number): Bill | null {
  const row = db.prepare('SELECT * FROM bills WHERE id = ?').get(id) as RawBill | undefined;
  if (!row) return null;
  return rowToBill(row);
}

export function markBillPaid(id: number): Bill | null {
  db.prepare(`UPDATE bills SET status = 'paid' WHERE id = ?`).run(id);
  return getBillById(id);
}

export function getDashboardStats(): DashboardStats {
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();
  const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).toISOString();

  const todayBookings = (db
    .prepare(
      `SELECT COUNT(*) as count FROM bookings 
       WHERE status = 'booked' AND start_time >= ? AND start_time < ?`,
    )
    .get(todayStart, todayEnd) as any).count;

  const todayRevenue = (db
    .prepare(
      `SELECT COALESCE(SUM(total_amount), 0) as total FROM bills 
       WHERE status != 'cancelled' AND created_at >= ? AND created_at < ?`,
    )
    .get(todayStart, todayEnd) as any).total;

  const totalBills = (db.prepare(`SELECT COUNT(*) as count FROM bills WHERE status != 'cancelled'`).get() as any)
    .count;

  const activeStudios = (db.prepare(`SELECT COUNT(*) as count FROM studios WHERE status = 'active'`).get() as any)
    .count;

  const todayBookedHours = (db
    .prepare(
      `SELECT COALESCE(SUM(total_hours), 0) as total FROM bookings 
       WHERE status = 'booked' AND start_time >= ? AND start_time < ?`,
    )
    .get(todayStart, todayEnd) as any).total;

  const studioUtilization =
    activeStudios > 0 ? Math.round((todayBookedHours / (activeStudios * 12)) * 100) : 0;

  return {
    todayBookings,
    todayRevenue: todayRevenue || 0,
    studioUtilization: Math.min(studioUtilization, 100),
    totalBills,
  };
}
