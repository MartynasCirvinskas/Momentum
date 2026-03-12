import { useState, useEffect, useCallback } from 'react';
import { Habit, HabitEntry, UserProfile } from '../types';
import {
  loadHabits, loadEntries, loadProfile,
  addEntry, removeEntry, saveHabit, deleteHabit, archiveHabit, addPoints,
} from '../store/habitsStore';
import { computeHabitStats, pointsForCompletion } from '../utils/streaks';
import { todayStr } from '../utils/dates';
import * as Haptics from 'expo-haptics';

export function useHabits() {
  const [habits, setHabits]   = useState<Habit[]>([]);
  const [entries, setEntries] = useState<HabitEntry[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [h, e, p] = await Promise.all([loadHabits(), loadEntries(), loadProfile()]);
    setHabits(h);
    setEntries(e);
    setProfile(p);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const toggleCompletion = useCallback(async (habit: Habit, date = todayStr()) => {
    const alreadyDone = entries.some((e) => e.habitId === habit.id && e.date === date);

    if (alreadyDone) {
      await removeEntry(habit.id, date);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else {
      // Compute streak before adding today
      const habitEntries = entries.filter((e) => e.habitId === habit.id);
      const stats = computeHabitStats(habit, habitEntries);
      const pts = pointsForCompletion(stats.currentStreak);

      const entry: HabitEntry = {
        id: `${habit.id}_${date}`,
        habitId: habit.id,
        date,
        completedAt: Date.now(),
      };
      await addEntry(entry);

      // Check if all habits scheduled today are done (perfect day)
      const allEntries = [...entries, entry];
      const todayHabits = habits.filter((h) => !h.archivedAt);
      const allDone = todayHabits.every((h) =>
        allEntries.some((e) => e.habitId === h.id && e.date === date)
      );

      const updatedProfile = await addPoints(pts, allDone && todayHabits.length > 0);
      setProfile(updatedProfile);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    await refresh();
  }, [habits, entries, refresh]);

  const handleSaveHabit = useCallback(async (habit: Habit) => {
    await saveHabit(habit);
    await refresh();
  }, [refresh]);

  const handleDeleteHabit = useCallback(async (id: string) => {
    await deleteHabit(id);
    await refresh();
  }, [refresh]);

  const handleArchiveHabit = useCallback(async (id: string) => {
    await archiveHabit(id);
    await refresh();
  }, [refresh]);

  const activeHabits = habits.filter((h) => !h.archivedAt);

  const getStats = useCallback((habit: Habit) =>
    computeHabitStats(habit, entries.filter((e) => e.habitId === habit.id)),
    [entries]
  );

  const isCompleted = useCallback((habitId: string, date = todayStr()) =>
    entries.some((e) => e.habitId === habitId && e.date === date),
    [entries]
  );

  return {
    habits: activeHabits,
    allHabits: habits,
    entries,
    profile,
    loading,
    toggleCompletion,
    saveHabit: handleSaveHabit,
    deleteHabit: handleDeleteHabit,
    archiveHabit: handleArchiveHabit,
    getStats,
    isCompleted,
    refresh,
  };
}
