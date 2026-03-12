import { format, isToday, isYesterday, parseISO, differenceInCalendarDays, eachDayOfInterval, subDays, startOfWeek, endOfWeek } from 'date-fns';

export const toDateStr = (date: Date = new Date()): string => format(date, 'yyyy-MM-dd');
export const todayStr = (): string => toDateStr(new Date());
export const parseDateStr = (str: string): Date => parseISO(str);

export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const DAY_NAMES_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Is a habit scheduled for a given date? */
export function isScheduledForDate(schedule: { type: string; days?: number[]; timesPerWeek?: number }, date: Date): boolean {
  if (schedule.type === 'daily') return true;
  if (schedule.type === 'specific_days') {
    return (schedule.days ?? []).includes(date.getDay());
  }
  // x_per_week: always show (user decides which days)
  return true;
}

/** Last 7 days as date strings (newest last) */
export function last7Days(): string[] {
  return Array.from({ length: 7 }, (_, i) => toDateStr(subDays(new Date(), 6 - i)));
}

/** Last N days */
export function lastNDays(n: number): string[] {
  return Array.from({ length: n }, (_, i) => toDateStr(subDays(new Date(), n - 1 - i)));
}

export function dayOfWeek(dateStr: string): number {
  return parseISO(dateStr).getDay();
}

export function friendlyDate(dateStr: string): string {
  const d = parseISO(dateStr);
  if (isToday(d)) return 'Today';
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'MMM d');
}
