import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, Alert, StatusBar, useColorScheme, Switch, Platform,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { v4 as uuidv4 } from 'uuid';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Habit, HabitCategory, CATEGORY_META, ScheduleType, HABIT_COLORS } from '../types';
import { useHabits } from '../hooks/useHabits';
import { COLORS, useThemeColors } from '../theme/colors';
import { requestNotificationPermissions, scheduleHabitReminder, cancelHabitReminder } from '../hooks/useNotifications';
import { StackParamList } from '../navigation/AppNavigator';
import { DAY_NAMES } from '../utils/dates';

type Props = {
  navigation: NativeStackNavigationProp<StackParamList, 'AddHabit'>;
  route: RouteProp<StackParamList, 'AddHabit'>;
};

const EMOJIS = ['💪','📚','🧘','💊','🥗','💧','🏃','🎯','✍️','🎸','🌿','😴','💰','🧹','📱','🤝','🎨','🏋️'];
const CATEGORIES = Object.keys(CATEGORY_META) as HabitCategory[];
const DAY_ABBR = ['Su','Mo','Tu','We','Th','Fr','Sa'];

export function AddHabitScreen({ navigation, route }: Props) {
  const theme = useThemeColors();
  const scheme = useColorScheme();
  const { saveHabit, deleteHabit } = useHabits();
  const editHabit = route.params?.habit as Habit | undefined;
  const isEdit = !!editHabit;

  const [name, setName] = useState(editHabit?.name ?? '');
  const [emoji, setEmoji] = useState(editHabit?.emoji ?? '💪');
  const [category, setCategory] = useState<HabitCategory>(editHabit?.category ?? 'health');
  const [color, setColor] = useState(editHabit?.color ?? COLORS.primary);
  const [scheduleType, setScheduleType] = useState<ScheduleType>(editHabit?.schedule.type ?? 'daily');
  const [days, setDays] = useState<number[]>(editHabit?.schedule.days ?? [1,2,3,4,5]);
  const [timesPerWeek, setTimesPerWeek] = useState(editHabit?.schedule.timesPerWeek ?? 3);
  const [reminderEnabled, setReminderEnabled] = useState(!!editHabit?.reminderTime);
  const [reminderTime, setReminderTime] = useState(editHabit?.reminderTime ?? '08:00');
  const [saving, setSaving] = useState(false);

  const toggleDay = (day: number) => {
    setDays((prev) => prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort());
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Name required');
      return;
    }

    setSaving(true);
    let notificationId = editHabit?.notificationId;

    const habit: Habit = {
      id: editHabit?.id ?? uuidv4(),
      name: name.trim(),
      emoji,
      category,
      color,
      schedule: {
        type: scheduleType,
        days: scheduleType === 'specific_days' ? days : undefined,
        timesPerWeek: scheduleType === 'x_per_week' ? timesPerWeek : undefined,
      },
      reminderTime: reminderEnabled ? reminderTime : undefined,
      notificationId,
      createdAt: editHabit?.createdAt ?? Date.now(),
    };

    if (reminderEnabled) {
      const hasPermission = await requestNotificationPermissions();
      if (hasPermission) {
        notificationId = await scheduleHabitReminder(habit);
        habit.notificationId = notificationId;
      } else {
        Alert.alert('Permission needed', 'Allow notifications in Settings to set reminders.');
      }
    } else if (notificationId) {
      await cancelHabitReminder(notificationId);
      habit.notificationId = undefined;
    }

    await saveHabit(habit);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaving(false);
    navigation.goBack();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={[styles.backIcon, { color: theme.onBackground }]}>←</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.onBackground }]}>{isEdit ? 'Edit Habit' : 'New Habit'}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        {/* Name */}
        <View style={[styles.nameRow, { backgroundColor: theme.card }]}>
          <Text style={styles.emojiPreview}>{emoji}</Text>
          <TextInput
            style={[styles.nameInput, { color: theme.onBackground }]}
            placeholder="Habit name…"
            placeholderTextColor={theme.onSurfaceVariant}
            value={name}
            onChangeText={setName}
            autoFocus={!isEdit}
          />
        </View>

        {/* Emoji picker */}
        <Text style={[styles.sectionLabel, { color: theme.onSurfaceVariant }]}>Icon</Text>
        <View style={styles.emojiGrid}>
          {EMOJIS.map((e) => (
            <TouchableOpacity
              key={e}
              style={[styles.emojiBtn,
                { borderColor: emoji === e ? color : theme.border },
                emoji === e && { backgroundColor: color + '22' }]}
              onPress={() => setEmoji(e)}
            >
              <Text style={{ fontSize: 22 }}>{e}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Color picker */}
        <Text style={[styles.sectionLabel, { color: theme.onSurfaceVariant }]}>Color</Text>
        <View style={styles.colorRow}>
          {HABIT_COLORS.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.colorDot, { backgroundColor: c },
                color === c && styles.colorDotSelected]}
              onPress={() => setColor(c)}
            />
          ))}
        </View>

        {/* Category */}
        <Text style={[styles.sectionLabel, { color: theme.onSurfaceVariant }]}>Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }}>
          <View style={styles.catRow}>
            {CATEGORIES.map((c) => (
              <TouchableOpacity
                key={c}
                style={[styles.catChip,
                  { borderColor: theme.border },
                  category === c && { backgroundColor: CATEGORY_META[c].color + '33', borderColor: CATEGORY_META[c].color }]}
                onPress={() => setCategory(c)}
              >
                <Text style={{ fontSize: 16 }}>{CATEGORY_META[c].emoji}</Text>
                <Text style={[styles.catLabel, { color: category === c ? CATEGORY_META[c].color : theme.onSurface }]}>
                  {CATEGORY_META[c].label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* Schedule */}
        <Text style={[styles.sectionLabel, { color: theme.onSurfaceVariant }]}>Schedule</Text>
        <View style={styles.scheduleRow}>
          {([['daily','Every Day'],['specific_days','Specific Days'],['x_per_week','X per Week']] as [ScheduleType, string][]).map(([type, label]) => (
            <TouchableOpacity
              key={type}
              style={[styles.scheduleBtn,
                { borderColor: theme.border },
                scheduleType === type && { backgroundColor: color + '22', borderColor: color }]}
              onPress={() => setScheduleType(type)}
            >
              <Text style={[styles.scheduleBtnText, { color: scheduleType === type ? color : theme.onSurface }]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {scheduleType === 'specific_days' && (
          <View style={styles.daysRow}>
            {DAY_ABBR.map((d, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.dayBtn,
                  { borderColor: theme.border },
                  days.includes(i) && { backgroundColor: color, borderColor: color }]}
                onPress={() => toggleDay(i)}
              >
                <Text style={[styles.dayBtnText, { color: days.includes(i) ? '#fff' : theme.onSurface }]}>{d}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {scheduleType === 'x_per_week' && (
          <View style={styles.timesRow}>
            {[1,2,3,4,5,6,7].map((n) => (
              <TouchableOpacity
                key={n}
                style={[styles.timesBtn,
                  { borderColor: theme.border },
                  timesPerWeek === n && { backgroundColor: color, borderColor: color }]}
                onPress={() => setTimesPerWeek(n)}
              >
                <Text style={[styles.timesBtnText, { color: timesPerWeek === n ? '#fff' : theme.onSurface }]}>{n}×</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Reminder */}
        <View style={[styles.reminderRow, { backgroundColor: theme.card }]}>
          <View>
            <Text style={[styles.reminderTitle, { color: theme.onSurface }]}>⏰ Daily Reminder</Text>
            <Text style={[styles.reminderSub, { color: theme.onSurfaceVariant }]}>Notify me at a set time</Text>
          </View>
          <Switch
            value={reminderEnabled}
            onValueChange={setReminderEnabled}
            trackColor={{ false: theme.border, true: color }}
            thumbColor={COLORS.white}
          />
        </View>

        {reminderEnabled && (
          <TextInput
            style={[styles.timeInput, { color: theme.onSurface, borderColor: color, backgroundColor: theme.inputBg }]}
            value={reminderTime}
            onChangeText={setReminderTime}
            placeholder="HH:MM (e.g. 08:00)"
            placeholderTextColor={theme.onSurfaceVariant}
            keyboardType="numbers-and-punctuation"
            maxLength={5}
          />
        )}

        {/* Delete button (edit mode) */}
        {isEdit && (
          <TouchableOpacity
            style={[styles.deleteBtn, { borderColor: COLORS.danger }]}
            onPress={() => Alert.alert('Delete Habit?', 'All history will be lost.',
              [{ text: 'Cancel', style: 'cancel' },
               { text: 'Delete', style: 'destructive', onPress: async () => {
                 await deleteHabit(editHabit!.id);
                 navigation.goBack();
               }}]
            )}
          >
            <Text style={[styles.deleteBtnText, { color: COLORS.danger }]}>🗑 Delete Habit</Text>
          </TouchableOpacity>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <TouchableOpacity
        style={[styles.saveBtn, { backgroundColor: color }, saving && { opacity: 0.6 }]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveBtnText}>{saving ? 'Saving…' : isEdit ? '✓ Save Changes' : '✓ Create Habit'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 12,
  },
  backBtn: { padding: 8 },
  backIcon: { fontSize: 24, fontWeight: '600' },
  title: { fontSize: 18, fontWeight: '700' },
  content: { padding: 20, gap: 14 },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  emojiPreview: { fontSize: 32 },
  nameInput: { flex: 1, fontSize: 18, fontWeight: '600' },
  sectionLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase', marginTop: 6 },
  emojiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  emojiBtn: { width: 48, height: 48, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  colorDot: { width: 32, height: 32, borderRadius: 16 },
  colorDotSelected: { borderWidth: 3, borderColor: '#fff', transform: [{ scale: 1.2 }] },
  catRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 20 },
  catChip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1.5, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12 },
  catLabel: { fontSize: 13, fontWeight: '500' },
  scheduleRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  scheduleBtn: { flex: 1, minWidth: 90, borderWidth: 1.5, borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
  scheduleBtnText: { fontSize: 13, fontWeight: '600' },
  daysRow: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  dayBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  dayBtnText: { fontSize: 12, fontWeight: '700' },
  timesRow: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  timesBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  timesBtnText: { fontSize: 13, fontWeight: '700' },
  reminderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 14, padding: 16 },
  reminderTitle: { fontSize: 15, fontWeight: '600' },
  reminderSub: { fontSize: 12, marginTop: 2 },
  timeInput: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 12,
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 4,
  },
  deleteBtn: { borderWidth: 1.5, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  deleteBtnText: { fontSize: 15, fontWeight: '600' },
  saveBtn: { position: 'absolute', bottom: 32, left: 20, right: 20, borderRadius: 16, paddingVertical: 14, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  inputBg: '',
});
