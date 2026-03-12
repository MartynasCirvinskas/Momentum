import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Alert, StatusBar, useColorScheme,
} from 'react-native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useHabits } from '../hooks/useHabits';
import { Habit } from '../types';
import { COLORS, useThemeColors } from '../theme/colors';
import { TabParamList } from '../navigation/AppNavigator';

type Props = { navigation: BottomTabNavigationProp<TabParamList, 'Habits'> };

export function HabitsScreen({ navigation }: Props) {
  const theme = useThemeColors();
  const scheme = useColorScheme();
  const { habits, getStats, archiveHabit, deleteHabit } = useHabits();
  const [showArchived, setShowArchived] = useState(false);

  const handleLongPress = (habit: Habit) => {
    Alert.alert(
      habit.emoji + ' ' + habit.name,
      `Current streak: ${getStats(habit).currentStreak} days`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Edit', onPress: () => (navigation as any).navigate('AddHabit', { habit }) },
        { text: 'Archive', onPress: () => {
          Alert.alert('Archive habit?', 'You can view it later but it won\'t appear in Today.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Archive', style: 'destructive', onPress: () => archiveHabit(habit.id) },
            ]
          );
        }},
        { text: 'Delete', style: 'destructive', onPress: () => {
          Alert.alert('Delete habit?', 'This will delete all history too. This cannot be undone.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Delete', style: 'destructive', onPress: () => deleteHabit(habit.id) },
            ]
          );
        }},
      ]
    );
  };

  const renderHabit = ({ item }: { item: Habit }) => {
    const stats = getStats(item);
    const scheduleLabel = (() => {
      if (item.schedule.type === 'daily') return 'Every day';
      if (item.schedule.type === 'specific_days') {
        const dayNames = ['Su','Mo','Tu','We','Th','Fr','Sa'];
        return (item.schedule.days ?? []).map((d) => dayNames[d]).join(', ');
      }
      return `${item.schedule.timesPerWeek}x/week`;
    })();

    return (
      <TouchableOpacity
        style={[styles.habitCard, { backgroundColor: theme.card, borderColor: theme.border }]}
        onPress={() => (navigation as any).navigate('AddHabit', { habit: item })}
        onLongPress={() => handleLongPress(item)}
      >
        <View style={[styles.habitColorBar, { backgroundColor: item.color }]} />
        <Text style={styles.habitEmoji}>{item.emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.habitName, { color: theme.onSurface }]}>{item.name}</Text>
          <Text style={[styles.habitMeta, { color: theme.onSurfaceVariant }]}>
            {scheduleLabel} {item.reminderTime ? `· ⏰ ${item.reminderTime}` : ''}
          </Text>
        </View>
        <View style={styles.statsCol}>
          {stats.currentStreak > 0 && (
            <Text style={[styles.streakText, { color: COLORS.warning }]}>🔥 {stats.currentStreak}</Text>
          )}
          <Text style={[styles.rateText, { color: theme.onSurfaceVariant }]}>
            {Math.round(stats.completionRate * 100)}%
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />

      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.onBackground }]}>My Habits</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => (navigation as any).navigate('AddHabit', {})}
        >
          <Text style={styles.addBtnText}>＋ Add</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={habits}
        keyExtractor={(h) => h.id}
        renderItem={renderHabit}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>✨</Text>
            <Text style={[styles.emptyTitle, { color: theme.onBackground }]}>No habits yet</Text>
            <Text style={[styles.emptyText, { color: theme.onSurfaceVariant }]}>
              Add your first habit and start building momentum!
            </Text>
            <TouchableOpacity
              style={styles.ctaBtn}
              onPress={() => (navigation as any).navigate('AddHabit', {})}
            >
              <Text style={styles.ctaBtnText}>＋ Add First Habit</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  title: { fontSize: 26, fontWeight: '800' },
  addBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  list: { paddingHorizontal: 16, paddingBottom: 40 },
  habitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1.5,
    overflow: 'hidden',
    paddingRight: 16,
    paddingVertical: 14,
    gap: 12,
  },
  habitColorBar: { width: 4, height: '100%', position: 'absolute', left: 0 },
  habitEmoji: { fontSize: 24, marginLeft: 20 },
  habitName: { fontSize: 15, fontWeight: '600' },
  habitMeta: { fontSize: 12, marginTop: 2 },
  statsCol: { alignItems: 'flex-end', gap: 2 },
  streakText: { fontSize: 13, fontWeight: '700' },
  rateText: { fontSize: 12 },
  empty: { alignItems: 'center', paddingTop: 60, gap: 12, paddingHorizontal: 40 },
  emptyEmoji: { fontSize: 56 },
  emptyTitle: { fontSize: 20, fontWeight: '700' },
  emptyText: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  ctaBtn: {
    marginTop: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  ctaBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
