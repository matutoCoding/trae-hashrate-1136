import db from '../db.js';
import type { Booking, CreateBookingRequest } from '../../shared/types.js';
import { findAdjacentBookings, mergeBookings, splitBookingOnCancel } from './mergeSplit.js';
import { generateBill } from './bills.js';

interface RawBooking {
  id: number;
  studio_id: number;
  photographer_name: string;
  photographer_phone: string;
  start_time: string;
  end_time: string;
  total_hours: number;
  scene_plan_id: number | null;
  merged_from: string;
  is_merged: number;
  status: string;
  created_at: string;
}

function rowToBooking(row: RawBooking): Booking {
  return {
    id: row.id,
    studioId: row.studio_id,
    photographerName: row.photographer_name,
    photographerPhone: row.photographer_phone,
    startTime: row.start_time,
    endTime: row.end_time,
    totalHours: row.total_hours,
    scenePlanId: row.scene_plan_id,
    mergedFrom: JSON.parse(row.merged_from || '[]'),
    isMerged: !!row.is_merged,
    status: row.status as any,
    createdAt: row.created_at,
  };
}

export function getAllBookings(): Booking[] {
  const rows = db
    .prepare('SELECT * FROM bookings ORDER BY start_time DESC')
    .all() as RawBooking[];
  return rows.map(rowToBooking);
}

export function getBookingById(id: number): Booking | null {
  const row = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id) as RawBooking | undefined;
  if (!row) return null;
  return rowToBooking(row);
}

function getStudioBookingsInRange(studioId: number, startTime: string, endTime: string, excludeId?: number): RawBooking[] {
  const query = `
    SELECT * FROM bookings 
    WHERE studio_id = ? 
      AND status = 'booked'
      AND start_time < ? 
      AND end_time > ?
      ${excludeId ? 'AND id != ?' : ''}
  `;
  const params: any[] = [studioId, endTime, startTime];
  if (excludeId) params.push(excludeId);
  return db.prepare(query).all(...params) as RawBooking[];
}

export function createBooking(data: CreateBookingRequest) {
  const conflicting = getStudioBookingsInRange(data.studioId, data.startTime, data.endTime);
  if (conflicting.length > 0) {
    const adjacent = conflicting.filter((b) => b.photographer_name === data.photographerName);
    const nonAdjacent = conflicting.filter((b) => b.photographer_name !== data.photographerName);
    if (nonAdjacent.length > 0) {
      throw new Error('该时段已被其他摄影师预约');
    }
  }

  const adjacentBookings = findAdjacentBookings(
    data.studioId,
    data.photographerName,
    data.startTime,
    data.endTime,
  );

  let bookingData: {
    studioId: number;
    photographerName: string;
    photographerPhone: string;
    startTime: string;
    endTime: string;
    totalHours: number;
    scenePlanId: number | null;
    mergedFrom: number[];
    isMerged: boolean;
  };

  if (adjacentBookings.length > 0) {
    bookingData = mergeBookings(adjacentBookings, {
      ...data,
      scenePlanId: data.scenePlanId ?? null,
    });
  } else {
    const start = new Date(data.startTime).getTime();
    const end = new Date(data.endTime).getTime();
    const totalHours = (end - start) / (1000 * 60 * 60);
    bookingData = {
      studioId: data.studioId,
      photographerName: data.photographerName,
      photographerPhone: data.photographerPhone,
      startTime: data.startTime,
      endTime: data.endTime,
      totalHours,
      scenePlanId: data.scenePlanId ?? null,
      mergedFrom: [],
      isMerged: false,
    };
  }

  const insertBooking = db.prepare(`
    INSERT INTO bookings (studio_id, photographer_name, photographer_phone, start_time, end_time, 
                          total_hours, scene_plan_id, merged_from, is_merged, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'booked')
  `);

  const result = insertBooking.run(
    bookingData.studioId,
    bookingData.photographerName,
    bookingData.photographerPhone,
    bookingData.startTime,
    bookingData.endTime,
    bookingData.totalHours,
    bookingData.scenePlanId,
    JSON.stringify(bookingData.mergedFrom),
    bookingData.isMerged ? 1 : 0,
  );

  const newBookingId = result.lastInsertRowid as number;

  if (adjacentBookings.length > 0) {
    const updateStmt = db.prepare(
      `UPDATE bookings SET status = 'merged_into_booking', merged_from = ? WHERE id = ?`,
    );
    adjacentBookings.forEach((b) => {
      updateStmt.run(JSON.stringify([newBookingId]), b.id);
    });

    const deleteBills = db.prepare(`DELETE FROM bills WHERE booking_id IN (${adjacentBookings.map(() => '?').join(',')})`);
    deleteBills.run(...adjacentBookings.map((b) => b.id));
  }

  const bill = generateBill(newBookingId);

  return {
    booking: getBookingById(newBookingId)!,
    bill,
    merged: bookingData.isMerged,
  };
}

export function cancelBooking(id: number) {
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id) as RawBooking | undefined;
  if (!booking) {
    throw new Error('预约不存在');
  }
  if (booking.status !== 'booked') {
    throw new Error('该预约无法取消');
  }

  const splitSegments = splitBookingOnCancel(booking);
  const result: {
    cancelled: boolean;
    splitBookings: Booking[];
    splitBills: any[];
  } = {
    cancelled: true,
    splitBookings: [],
    splitBills: [],
  };

  if (splitSegments.length > 0) {
    const insertBooking = db.prepare(`
      INSERT INTO bookings (studio_id, photographer_name, photographer_phone, start_time, end_time,
                            total_hours, scene_plan_id, merged_from, is_merged, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 'booked')
    `);

    splitSegments.forEach((seg) => {
      const r = insertBooking.run(
        seg.studioId,
        seg.photographerName,
        seg.photographerPhone,
        seg.startTime,
        seg.endTime,
        seg.totalHours,
        seg.scenePlanId,
        JSON.stringify(seg.mergedFrom),
      );
      const newBookingId = r.lastInsertRowid as number;
      const newBooking = getBookingById(newBookingId)!;
      const newBill = generateBill(newBookingId);
      result.splitBookings.push(newBooking);
      result.splitBills.push(newBill);
    });
  }

  db.prepare(`UPDATE bookings SET status = 'cancelled' WHERE id = ?`).run(id);
  db.prepare(`UPDATE bills SET status = 'cancelled' WHERE booking_id = ?`).run(id);

  return result;
}
