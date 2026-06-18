import dayjs from 'dayjs';

export function formatDateTime(input: string | Date): string {
  return dayjs(input).format('YYYY-MM-DD HH:mm');
}

export function formatDate(input: string | Date): string {
  return dayjs(input).format('YYYY-MM-DD');
}

export function formatTime(input: string | Date): string {
  return dayjs(input).format('HH:mm');
}

export function formatCurrency(amount: number): string {
  return `¥${amount.toFixed(2)}`;
}

export function formatHours(hours: number): string {
  const whole = Math.floor(hours);
  const mins = Math.round((hours - whole) * 60);
  if (mins === 0) return `${whole}小时`;
  if (whole === 0) return `${mins}分钟`;
  return `${whole}小时${mins}分钟`;
}
