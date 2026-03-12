import React, { useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, useColorScheme, Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useHabits } from '../hooks/useHabits';
import { HabitRow } from '../components/HabitRow';
import { ProgressRing } from '../components/ProgressRing';
import { Habit } from '../types';
import { isScheduledForDate, friendlyDate, todayStr } from '../utils/dates';
import { COLORS, useThemeColors } from '../theme/colors';
import { TabParamList } from '../navigation/AppNavigator';

type Props = { navigation: BottomTabNavigationProp<TabParamList, 'Today'> };

export function TodayScreen({ navigation }: Props) {
  const theme = useThemeColors();
  const scheme = useColorScheme();
  const { habits, entries, profile, loading, toggleCompletion, getStats, isCompleted } = useHabits();

  const today = new Date();
  const todayDate = todayStr();
  const scheduled = habits.filter((h) => isScheduledForDate(h.schedule, today));
  const completedCount = scheduled.filter((h) => isCompleted(h.id, todayDate)).length;
  const progress = scheduled.length > 0 ? completedCount / scheduled.length : 0;
  const isPerfect = completedCount === scheduled.length && scheduled.length > 0;

  const handleLongPress = useCallback((habit: Habit) => {
    Alert.alert(habit.emoji + ' ' + habit.name, 'What do you want to do?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Edit',
        onPress: () => (navigation as any).navigate('AddHabit', { habit }),
      },
    ]);
  }, [navigation]);

  if (!loading && habits.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
        <View style={styles.header}>
          <Text style={[styles.greeting, { color: theme.onBackground }]}>Good day! 🌟</Text>
          <Text style={[styles.dateLabel, { color: theme.onSurfaceVariant }]}>{friendlyDate(todayDate)}</Text>
        </View>
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🌱</Text>
          <Text style={[styles.emptyTitle, { color: theme.onBackground }]}>No habits yet</Text>
          <Text style={[styles.emptyText, { color: theme.onSurfaceVariant }]}>
            Head to the Habits tab and add your first habit to start building momentum.
          </Text>
        </View>
      </View>
    );
  }

  const greetingHour = today.getHours();
  const greeting = greetingHour < 12 ? 'Good morning' : greetingHour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />

      <FlatList
        data={scheduled}
        keyExtractor={(h) => h.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.headerSection}>
            {/* Greeting */}
            <View style={styles.header}>
              <View>
                <Text style={[styles.greeting, { color: theme.onBackground }]}>{greeting} 👋</Text>
                <Text style={[styles.dateLabel, { color: theme.onSurfaceVariant }]}>{friendlyDate(todayDate)}</Text>
              </View>
              {profile && (
                <View style={[styles.levelBadge, { backgroundColor: theme.card }]}>
                  <Text style={[styles.levelText, { color: COLORS.primary }]}>Lvl {profile.level}</Text>
                  <Text style={[styles.pointsText, { color: theme.onSurfaceVariant }]}>⭐ {profile.totalPoints}</Text>
                </View>
              )}
            </View>

            {/* Progress ring */}
            <View style={[styles.progressCard, { backgroundColor: theme.card }]}>
              <ProgressRing
                progress={progress}
                size={110}
                strokeWidth={10}
                color={isPerfect ? COLORS.gold : COLORS.primary}
                trackColor={theme.border}
              />
              <View style={styles.progressInfo}>
                <Text style={[styles.progressFraction, { color: theme.onBackground }]}>
                  {completedCount}/{scheduled.length}
                </Text>
                <Text style={[styles.progressLabel, { color: theme.onSurfaceVariant }]}>
                  {isPerfect ? '🎉 Perfect day!' : 'Done today'}
                </Text>
                {profile && (
                  <View style={styles.xpBarContainer}>
                    <View style={[styles.xpBar, { backgroundColor: theme.border }]}>
                      <View style={[styles.xpBarFill, {
                        width: `${(profile.xpInLevel / profile.xpForNextLevel) * 100}%`,
                        backgroundColor: COLORS.primary,
                      }]} />
                    </View>
                    <Text style={[styles.xpText, { color: theme.onSurfaceVariant }]}>
                      {profile.xpInLevel}/{profile.xpForNextLevel} XP
                    </Text>
                  </View>
                )}
              </View>
            </View>

            <Text style={[styles.sectionTitle, { color: theme.onSurfaceVariant }]}>
              TODAY'S HABITS
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <HabitRow
            habit={item}
            stats={getStats(item)}
            completed={isCompleted(item.id, todayDate)}
            onToggle={() => toggleCompletion(item)}
            onLongPress={() => handleLongPress(item)}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListEmptyComponent={
          <View style={styles.noScheduled}>
            <Text style={[styles.noScheduledText, { color: theme.onSurfaceVariant }]}>
              No habits scheduled for today 🎉
            </Text>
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
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  greeting: { fontSize: 24, fontWeight: '800' },
  dateLabel: { fontSize: 14, marginTop: 2 },
  levelBadge: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 2,
  },
  levelText: { fontSize: 16, fontWeight: '800' },
  pointsText: { fontSize: 11 },
  headerSection: { paddingTop: 0 },
  progressCard: {
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    marginBottom: 24,
  },
  progressInfo: { flex: 1, gap: 4 },
  progressFraction: { fontSize: 32, fontWeight: '800' },
  progressLabel: { fontSize: 14 },
  xpBarContainer: { marginTop: 8, gap: 4 },
  xpBar: { height: 6, borderRadius: 3, overflow: 'hidden' },
  xpBarFill: { height: 6, borderRadius: 3 },
  xpText: { fontSize: 11 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  list: { paddingHorizontal: 16, paddingBottom: 40 },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    gap: 12,
  },
  emptyEmoji: { fontSize: 56 },
  emptyTitle: { fontSize: 20, fontWeight: '700' },
  emptyText: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  noScheduled: { alignItems: 'center', padding: 32 },
  noScheduledText: { fontSize: 15 },
});
