import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { lastNDays, toDateStr, DAY_NAMES } from '../utils/dates';
import { useThemeColors } from '../theme/colors';

interface Props {
  completedDates: Set<string>;
  color?: string;
  weeks?: number;
}

export function HeatmapCalendar({ completedDates, color = '#6C63FF', weeks = 14 }: Props) {
  const theme = useThemeColors();
  const days = lastNDays(weeks * 7);

  // Pad to full week starting on Sunday
  const firstDay = new Date(days[0]);
  const startPad = firstDay.getDay(); // 0=Sun
  const paddedDays: (string | null)[] = [
    ...Array(startPad).fill(null),
    ...days,
  ];

  // Split into weeks
  const weekChunks: (string | null)[][] = [];
  for (let i = 0; i < paddedDays.length; i += 7) {
    weekChunks.push(paddedDays.slice(i, i + 7));
  }

  const getOpacity = (date: string | null): number => {
    if (!date) return 0;
    return completedDates.has(date) ? 1 : 0;
  };

  return (
    <View style={styles.container}>
      {/* Day labels */}
      <View style={styles.dayLabels}>
        {DAY_NAMES.map((d) => (
          <Text key={d} style={[styles.dayLabel, { color: theme.onSurfaceVariant }]}>{d[0]}</Text>
        ))}
      </View>

      {/* Grid — columns = weeks */}
      <View style={styles.grid}>
        {weekChunks.map((week, wi) => (
          <View key={wi} style={styles.weekCol}>
            {week.map((date, di) => {
              const filled = date ? completedDates.has(date) : false;
              const isToday = date === toDateStr();
              return (
                <View
                  key={di}
                  style={[
                    styles.cell,
                    { backgroundColor: filled ? color : theme.card },
                    isToday && { borderWidth: 1.5, borderColor: color },
                    !date && { opacity: 0 },
                  ]}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const CELL = 12;
const GAP = 3;

const styles = StyleSheet.create({
  container: { gap: 6 },
  dayLabels: {
    flexDirection: 'column',
    position: 'absolute',
    left: 0,
    top: 0,
    gap: GAP,
  },
  dayLabel: { fontSize: 8, height: CELL, lineHeight: CELL, width: 10 },
  grid: {
    flexDirection: 'row',
    gap: GAP,
    marginLeft: 14,
  },
  weekCol: { flexDirection: 'column', gap: GAP },
  cell: {
    width: CELL,
    height: CELL,
    borderRadius: 3,
  },
});
