// ─── Habit types ──────────────────────────────────────────────────────────────

export type HabitCategory = 'health' | 'fitness' | 'learning' | 'productivity' | 'social' | 'mindfulness' | 'finance' | 'other';

export type ScheduleType = 'daily' | 'specific_days' | 'x_per_week';

export interface HabitSchedule {
  type: ScheduleType;
  days?: number[];        // 0=Sun … 6=Sat (for specific_days)
  timesPerWeek?: number;  // for x_per_week
}

export interface Habit {
  id: string;
  name: string;
  emoji: string;
  category: HabitCategory;
  schedule: HabitSchedule;
  reminderTime?: string;       // "HH:MM" — null = no reminder
  color: string;               // hex
  notificationId?: string;     // expo notification id
  createdAt: number;
  archivedAt?: number;
}

// ─── Entry types ──────────────────────────────────────────────────────────────

export interface HabitEntry {
  id: string;
  habitId: string;
  date: string;          // "YYYY-MM-DD"
  completedAt: number;
}

// ─── Stats / gamification ─────────────────────────────────────────────────────

export interface HabitStats {
  habitId: string;
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  completionRate: number; // 0–1
  lastCompletedDate?: string;
}

export interface UserProfile {
  totalPoints: number;
  level: number;
  xpInLevel: number;      // XP towards next level
  xpForNextLevel: number;
  totalXpEarned: number;
  perfectDays: number;    // days where all habits were done
  joinedAt: number;
}

// ─── Achievements ─────────────────────────────────────────────────────────────

export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  unlockedAt?: number;
}

// ─── Category metadata ────────────────────────────────────────────────────────

export const CATEGORY_META: Record<HabitCategory, { emoji: string; label: string; color: string }> = {
  health:        { emoji: '💊', label: 'Health',        color: '#FF6B6B' },
  fitness:       { emoji: '💪', label: 'Fitness',       color: '#FF9500' },
  learning:      { emoji: '📚', label: 'Learning',      color: '#5E5CE6' },
  productivity:  { emoji: '⚡', label: 'Productivity',  color: '#32D74B' },
  social:        { emoji: '👥', label: 'Social',        color: '#FF375F' },
  mindfulness:   { emoji: '🧘', label: 'Mindfulness',   color: '#30B0C7' },
  finance:       { emoji: '💰', label: 'Finance',       color: '#FFD60A' },
  other:         { emoji: '✨', label: 'Other',         color: '#BF5AF2' },
};

export const HABIT_COLORS = [
  '#6C63FF', '#FF6B6B', '#FF9500', '#32D74B',
  '#30B0C7', '#FF375F', '#FFD60A', '#BF5AF2',
  '#5E5CE6', '#FF2D55', '#00C7BE', '#34C759',
];
