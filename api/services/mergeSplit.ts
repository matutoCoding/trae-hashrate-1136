import db from '../db.js';

const MERGE_THRESHOLD_MS = 5 * 60 * 1000;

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
}

export function findAdjacentBookings(
  studioId: number,
  photographerName: string,
  startTime: string,
  endTime: string,
  excludeBookingId?: number,
): RawBooking[] {
  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();

  const allBookings = db
    .prepare(
      `SELECT * FROM bookings 
       WHERE studio_id = ? 
         AND photographer_name = ? 
         AND status = 'booked'
         ${excludeBookingId ? 'AND id != ?' : ''}`,
    )
    .all(...(excludeBookingId ? [studioId, photographerName, excludeBookingId] : [studioId, photographerName])) as RawBooking[];

  return allBookings.filter((b) => {
    const bStart = new Date(b.start_time).getTime();
    const bEnd = new Date(b.end_time).getTime();

    const newAdjacentBefore = Math.abs(bEnd - start) <= MERGE_THRESHOLD_MS;
    const newAdjacentAfter = Math.abs(end - bStart) <= MERGE_THRESHOLD_MS;
    const overlaps = start < bEnd && end > bStart;

    return newAdjacentBefore || newAdjacentAfter || overlaps;
  });
}

export function mergeBookings(
  existingBookings: RawBooking[],
  newBookingData: {
    studioId: number;
    photographerName: string;
    photographerPhone: string;
    startTime: string;
    endTime: string;
    scenePlanId: number | null;
  },
) {
  const allTimes: number[] = [];
  const mergedIds: number[] = [];

  existingBookings.forEach((b) => {
    allTimes.push(new Date(b.start_time).getTime());
    allTimes.push(new Date(b.end_time).getTime());
    mergedIds.push(b.id);
  });
  allTimes.push(new Date(newBookingData.startTime).getTime());
  allTimes.push(new Date(newBookingData.endTime).getTime());

  const minTime = new Date(Math.min(...allTimes));
  const maxTime = new Date(Math.max(...allTimes));
  const totalHours = (maxTime.getTime() - minTime.getTime()) / (1000 * 60 * 60);

  const scenePlanId = newBookingData.scenePlanId || existingBookings[0]?.scene_plan_id || null;

  return {
    studioId: newBookingData.studioId,
    photographerName: newBookingData.photographerName,
    photographerPhone: newBookingData.photographerPhone,
    startTime: minTime.toISOString(),
    endTime: maxTime.toISOString(),
    totalHours,
    scenePlanId,
    mergedFrom: mergedIds,
    isMerged: mergedIds.length > 0,
  };
}

export function splitBookingOnCancel(booking: RawBooking) {
  if (!booking.is_merged) {
    return [];
  }

  let mergedFrom: number[] = [];
  try {
    mergedFrom = JSON.parse(booking.merged_from || '[]');
  } catch {
    mergedFrom = [];
  }

  if (mergedFrom.length === 0) {
    return [];
  }

  const originalBookings = db
    .prepare(`SELECT * FROM bookings WHERE id IN (${mergedFrom.map(() => '?').join(',')})`)
    .all(...mergedFrom) as RawBooking[];

  if (originalBookings.length === 0) {
    return [];
  }

  return originalBookings.map((b) => ({
    studioId: b.studio_id,
    photographerName: b.photographer_name,
    photographerPhone: b.photographer_phone,
    startTime: b.start_time,
    endTime: b.end_time,
    totalHours: b.total_hours,
    scenePlanId: b.scene_plan_id,
    mergedFrom: [] as number[],
    isMerged: false,
  }));
}
