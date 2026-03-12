import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, {
  useAnimatedStyle, useSharedValue, withSpring, withSequence, withTiming,
} from 'react-native-reanimated';
import { Habit, HabitStats } from '../types';
import { useThemeColors, COLORS } from '../theme/colors';
import { streakMultiplier } from '../utils/streaks';

interface Props {
  habit: Habit;
  stats: HabitStats;
  completed: boolean;
  onToggle: () => void;
  onLongPress?: () => void;
}

export const HabitRow = memo(function HabitRow({ habit, stats, completed, onToggle, onLongPress }: Props) {
  const theme = useThemeColors();
  const scale = useSharedValue(1);
  const checkScale = useSharedValue(completed ? 1 : 0);

  const handlePress = () => {
    scale.value = withSequence(withSpring(0.95), withSpring(1));
    checkScale.value = completed
      ? withTiming(0, { duration: 200 })
      : withSequence(withSpring(1.3), withSpring(1));
    onToggle();
  };

  const rowStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const checkStyle = useAnimatedStyle(() => ({ transform: [{ scale: checkScale.value }] }));

  const multiplier = streakMultiplier(stats.currentStreak);
  const isStreaking = stats.currentStreak >= 3;

  return (
    <TouchableOpacity onPress={handlePress} onLongPress={onLongPress} activeOpacity={0.85}>
      <Animated.View style={[
        styles.row,
        { backgroundColor: theme.card, borderColor: completed ? habit.color + '60' : theme.border },
        rowStyle,
      ]}>
        {/* Color bar */}
        <View style={[styles.colorBar, { backgroundColor: habit.color }]} />

        {/* Emoji */}
        <Text style={styles.emoji}>{habit.emoji}</Text>

        {/* Name + streak */}
        <View style={{ flex: 1 }}>
          <Text style={[styles.name, { color: theme.onSurface }]}>{habit.name}</Text>
          <View style={styles.metaRow}>
            {stats.currentStreak > 0 && (
              <Text style={[styles.streak, { color: isStreaking ? COLORS.warning : theme.onSurfaceVariant }]}>
                {isStreaking ? '🔥' : '⚡'} {stats.currentStreak}d streak
              </Text>
            )}
            {multiplier > 1 && (
              <Text style={[styles.multiplier, { color: COLORS.gold }]}>×{multiplier.toFixed(1)}</Text>
            )}
          </View>
        </View>

        {/* Check button */}
        <Animated.View style={[
          styles.checkBtn,
          {
            backgroundColor: completed ? habit.color : 'transparent',
            borderColor: completed ? habit.color : theme.border,
          },
          checkStyle,
        ]}>
          {completed && <Text style={styles.checkMark}>✓</Text>}
        </Animated.View>
      </Animated.View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1.5,
    overflow: 'hidden',
    paddingRight: 16,
    paddingVertical: 14,
    gap: 12,
  },
  colorBar: { width: 4, height: '100%', position: 'absolute', left: 0, borderRadius: 2 },
  emoji: { fontSize: 24, marginLeft: 20 },
  name: { fontSize: 16, fontWeight: '600' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 },
  streak: { fontSize: 12, fontWeight: '500' },
  multiplier: { fontSize: 12, fontWeight: '700', backgroundColor: '#FFD60A22', paddingHorizontal: 5, paddingVertical: 1, borderRadius: 6 },
  checkBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
