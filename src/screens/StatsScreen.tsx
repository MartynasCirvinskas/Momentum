import React, { useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, StatusBar, useColorScheme,
} from 'react-native';
import { useHabits } from '../hooks/useHabits';
import { HeatmapCalendar } from '../components/HeatmapCalendar';
import { COLORS, useThemeColors } from '../theme/colors';
import { todayStr, lastNDays } from '../utils/dates';

export function StatsScreen() {
  const theme = useThemeColors();
  const scheme = useColorScheme();
  const { habits, entries, getStats } = useHabits();

  // All completed dates (any habit) for global heatmap
  const allCompletedDates = useMemo(() =>
    new Set(entries.map((e) => e.date)),
    [entries]
  );

  const allStats = habits.map((h) => ({ habit: h, stats: getStats(h) }));
  const topStreak = allStats.reduce((max, { stats }) => Math.max(max, stats.currentStreak), 0);
  const longestEver = allStats.reduce((max, { stats }) => Math.max(max, stats.longestStreak), 0);
  const totalCompletions = entries.length;

  // Weekly completion rate (last 7 days)
  const last7 = lastNDays(7);
  const weeklyCompletions = last7.reduce((acc, date) =>
    acc + entries.filter((e) => e.date === date).length, 0
  );

  const statCards = [
    { label: 'Best Streak',     value: `${topStreak}d`,          emoji: '🔥', color: COLORS.warning },
    { label: 'Longest Ever',    value: `${longestEver}d`,         emoji: '⭐', color: COLORS.gold },
    { label: 'Total Done',      value: `${totalCompletions}`,     emoji: '✅', color: COLORS.success },
    { label: 'This Week',       value: `${weeklyCompletions}`,    emoji: '📅', color: COLORS.primary },
  ];

  const sortedByStreak = [...allStats].sort((a, b) => b.stats.currentStreak - a.stats.currentStreak);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: theme.onBackground }]}>Stats 📊</Text>

        {/* Stat cards */}
        <View style={styles.statGrid}>
          {statCards.map((card) => (
            <View key={card.label} style={[styles.statCard, { backgroundColor: theme.card }]}>
              <Text style={styles.statEmoji}>{card.emoji}</Text>
              <Text style={[styles.statValue, { color: card.color }]}>{card.value}</Text>
              <Text style={[styles.statLabel, { color: theme.onSurfaceVariant }]}>{card.label}</Text>
            </View>
          ))}
        </View>

        {/* Activity heatmap */}
        <View style={[styles.section, { backgroundColor: theme.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.onBackground }]}>Activity</Text>
          <Text style={[styles.sectionSub, { color: theme.onSurfaceVariant }]}>Last 14 weeks</Text>
          <View style={{ marginTop: 12 }}>
            <HeatmapCalendar completedDates={allCompletedDates} color={COLORS.primary} weeks={14} />
          </View>
        </View>

        {/* Per-habit breakdown */}
        {sortedByStreak.length > 0 && (
          <View>
            <Text style={[styles.listTitle, { color: theme.onSurfaceVariant }]}>HABIT STREAKS</Text>
            {sortedByStreak.map(({ habit, stats }) => (
              <View
                key={habit.id}
                style={[styles.habitStatRow, { backgroundColor: theme.card, borderColor: theme.border }]}
              >
                <Text style={styles.habitStatEmoji}>{habit.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.habitStatName, { color: theme.onSurface }]}>{habit.name}</Text>
                  <View style={[styles.completionBarBg, { backgroundColor: theme.border }]}>
                    <View style={[styles.completionBarFill, {
                      width: `${stats.completionRate * 100}%`,
                      backgroundColor: habit.color,
                    }]} />
                  </View>
                </View>
                <View style={styles.habitStatRight}>
                  <Text style={[styles.habitStatStreak, { color: stats.currentStreak > 0 ? COLORS.warning : theme.onSurfaceVariant }]}>
                    {stats.currentStreak > 0 ? `🔥 ${stats.currentStreak}d` : '—'}
                  </Text>
                  <Text style={[styles.habitStatRate, { color: theme.onSurfaceVariant }]}>
                    {Math.round(stats.completionRate * 100)}%
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, gap: 20 },
  title: { fontSize: 26, fontWeight: '800', paddingTop: 50 },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statCard: {
    flex: 1,
    minWidth: '45%',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  statEmoji: { fontSize: 28 },
  statValue: { fontSize: 28, fontWeight: '800' },
  statLabel: { fontSize: 12, textAlign: 'center' },
  section: { borderRadius: 20, padding: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  sectionSub: { fontSize: 12, marginTop: 2 },
  listTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  habitStatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 14,
    gap: 12,
    marginBottom: 10,
  },
  habitStatEmoji: { fontSize: 22 },
  habitStatName: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
  completionBarBg: { height: 5, borderRadius: 3, overflow: 'hidden' },
  completionBarFill: { height: 5, borderRadius: 3 },
  habitStatRight: { alignItems: 'flex-end', gap: 2 },
  habitStatStreak: { fontSize: 13, fontWeight: '700' },
  habitStatRate: { fontSize: 12 },
});
