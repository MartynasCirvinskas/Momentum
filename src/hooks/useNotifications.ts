import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { Habit } from '../types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  if (!Device.isDevice) return false;
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleHabitReminder(habit: Habit): Promise<string | undefined> {
  if (!habit.reminderTime) return undefined;
  const [hourStr, minuteStr] = habit.reminderTime.split(':');
  const hour = parseInt(hourStr, 10);
  const minute = parseInt(minuteStr, 10);

  // Cancel old notification if exists
  if (habit.notificationId) {
    await Notifications.cancelScheduledNotificationAsync(habit.notificationId).catch(() => {});
  }

  const messages: Record<string, string> = {
    health:       "Time for your health habit! 💊",
    fitness:      "Ready to crush your workout? 💪",
    learning:     "Knowledge awaits — time to learn! 📚",
    productivity: "Focus time! Let's get things done. ⚡",
    social:       "Don't forget your social habit today! 👥",
    mindfulness:  "Take a breath. Mindfulness time. 🧘",
    finance:      "Check your finance habit for today. 💰",
    other:        "Time to check in on your habit! ✨",
  };

  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: habit.emoji + ' ' + habit.name,
        body: messages[habit.category] ?? "Time to check in on your habit! ✨",
        data: { habitId: habit.id },
      },
      trigger: {
        hour,
        minute,
        repeats: true,
      },
    });
    return id;
  } catch (e) {
    console.warn('Failed to schedule notification:', e);
    return undefined;
  }
}

export async function cancelHabitReminder(notificationId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId).catch(() => {});
}

export async function cancelAllReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
