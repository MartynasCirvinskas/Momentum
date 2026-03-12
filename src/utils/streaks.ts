import { HabitEntry, HabitStats, Habit } from '../types';
import { toDateStr, isScheduledForDate, parseDateStr } from './dates';
import { subDays, differenceInCalendarDays } from 'date-fns';

/** Compute streak stats for a single habit */
export function computeHabitStats(habit: Habit, entries: HabitEntry[]): HabitStats {
  const completedDates = new Set(
    entries.filter((e) => e.habitId === habit.id).map((e) => e.date)
  );

  if (completedDates.size === 0) {
    return {
      habitId: habit.id,
      currentStreak: 0,
      longestStreak: 0,
      totalCompletions: 0,
      completionRate: 0,
    };
  }

  const today = new Date();
  const sorted = Array.from(completedDates).sort();
  const totalCompletions = sorted.length;

  // Current streak — walk backwards from today
  let currentStreak = 0;
  let checkDate = today;

  for (let i = 0; i < 365; i++) {
    const dateStr = toDateStr(checkDate);
    const scheduled = isScheduledForDate(habit.schedule, checkDate);
    const completed = completedDates.has(dateStr);

    if (!scheduled) {
      checkDate = subDays(checkDate, 1);
      continue;
    }

    // If today and not yet done, still ok (day not over)
    if (i === 0 && !completed) {
      checkDate = subDays(checkDate, 1);
      continue;
    }

    if (!completed) break;
    currentStreak++;
    checkDate = subDays(checkDate, 1);
  }

  // Longest streak
  let longestStreak = 0;
  let runningStreak = 0;
  let prevDate: Date | null = null;

  for (const dateStr of sorted) {
    const date = parseDateStr(dateStr);
    if (prevDate) {
      const diff = differenceInCalendarDays(date, prevDate);
      if (diff === 1) {
        runningStreak++;
      } else {
        runningStreak = 1;
      }
    } else {
      runningStreak = 1;
    }
    longestStreak = Math.max(longestStreak, runningStreak);
    prevDate = date;
  }

  // Completion rate (last 30 days)
  const days30 = Array.from({ length: 30 }, (_, i) => toDateStr(subDays(today, i)));
  const scheduledDays = days30.filter((d) => isScheduledForDate(habit.schedule, parseDateStr(d)));
  const completedDays = scheduledDays.filter((d) => completedDates.has(d));
  const completionRate = scheduledDays.length > 0 ? completedDays.length / scheduledDays.length : 0;

  return {
    habitId: habit.id,
    currentStreak,
    longestStreak,
    totalCompletions,
    completionRate,
    lastCompletedDate: sorted[sorted.length - 1],
  };
}

/** Streak multiplier for points */
export function streakMultiplier(streak: number): number {
  if (streak >= 100) return 3.0;
  if (streak >= 30)  return 2.0;
  if (streak >= 7)   return 1.5;
  return 1.0;
}

/** Points for completing a habit */
export function pointsForCompletion(streak: number): number {
  return Math.round(10 * streakMultiplier(streak));
}

/** XP thresholds per level (cumulative) */
export function xpForLevel(level: number): number {
  return Math.round(100 * Math.pow(1.4, level - 1));
}

export function levelFromTotalXp(totalXp: number): { level: number; xpInLevel: number; xpForNextLevel: number } {
  let level = 1;
  let remaining = totalXp;
  while (true) {
    const needed = xpForLevel(level);
    if (remaining < needed) {
      return { level, xpInLevel: remaining, xpForNextLevel: needed };
    }
    remaining -= needed;
    level++;
  }
}
