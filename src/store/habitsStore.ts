import AsyncStorage from '@react-native-async-storage/async-storage';
import { Habit, HabitEntry, UserProfile, Achievement } from '../types';
import { levelFromTotalXp } from '../utils/streaks';

const HABITS_KEY      = '@momentum_habits';
const ENTRIES_KEY     = '@momentum_entries';
const PROFILE_KEY     = '@momentum_profile';
const ACHIEVEMENTS_KEY= '@momentum_achievements';

// ─── Habits ──────────────────────────────────────────────────────────────────

export async function loadHabits(): Promise<Habit[]> {
  const raw = await AsyncStorage.getItem(HABITS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function saveHabit(habit: Habit): Promise<void> {
  const habits = await loadHabits();
  const idx = habits.findIndex((h) => h.id === habit.id);
  if (idx >= 0) habits[idx] = habit;
  else habits.push(habit);
  await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(habits));
}

export async function deleteHabit(id: string): Promise<void> {
  const habits = await loadHabits();
  await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(habits.filter((h) => h.id !== id)));
}

export async function archiveHabit(id: string): Promise<void> {
  const habits = await loadHabits();
  const h = habits.find((h) => h.id === id);
  if (h) { h.archivedAt = Date.now(); await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(habits)); }
}

// ─── Entries ─────────────────────────────────────────────────────────────────

export async function loadEntries(): Promise<HabitEntry[]> {
  const raw = await AsyncStorage.getItem(ENTRIES_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function addEntry(entry: HabitEntry): Promise<void> {
  const entries = await loadEntries();
  if (!entries.find((e) => e.habitId === entry.habitId && e.date === entry.date)) {
    entries.push(entry);
    await AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  }
}

export async function removeEntry(habitId: string, date: string): Promise<void> {
  const entries = await loadEntries();
  await AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(
    entries.filter((e) => !(e.habitId === habitId && e.date === date))
  ));
}

export async function isCompleted(habitId: string, date: string): Promise<boolean> {
  const entries = await loadEntries();
  return entries.some((e) => e.habitId === habitId && e.date === date);
}

// ─── User profile ─────────────────────────────────────────────────────────────

export async function loadProfile(): Promise<UserProfile> {
  const raw = await AsyncStorage.getItem(PROFILE_KEY);
  if (raw) return JSON.parse(raw);
  const initial: UserProfile = {
    totalPoints: 0,
    level: 1,
    xpInLevel: 0,
    xpForNextLevel: 100,
    totalXpEarned: 0,
    perfectDays: 0,
    joinedAt: Date.now(),
  };
  await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(initial));
  return initial;
}

export async function addPoints(points: number, isPerfectDay = false): Promise<UserProfile> {
  const profile = await loadProfile();
  const bonus = isPerfectDay ? 50 : 0;
  const totalXp = profile.totalXpEarned + points + bonus;
  const { level, xpInLevel, xpForNextLevel } = levelFromTotalXp(totalXp);
  const updated: UserProfile = {
    ...profile,
    totalPoints: profile.totalPoints + points + bonus,
    totalXpEarned: totalXp,
    level,
    xpInLevel,
    xpForNextLevel,
    perfectDays: isPerfectDay ? profile.perfectDays + 1 : profile.perfectDays,
  };
  await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(updated));
  return updated;
}

// ─── Achievements ─────────────────────────────────────────────────────────────

export async function loadAchievements(): Promise<Achievement[]> {
  const raw = await AsyncStorage.getItem(ACHIEVEMENTS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function unlockAchievement(id: string): Promise<void> {
  const achievements = await loadAchievements();
  if (!achievements.find((a) => a.id === id)) {
    achievements.push({ id, title: '', description: '', emoji: '', unlockedAt: Date.now() });
    await AsyncStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(achievements));
  }
}
