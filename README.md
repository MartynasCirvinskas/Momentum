# 🚀 Momentum — Habit Tracker with Streaks & Points

> Build habits. Earn points. Level up.

A gamified habit tracker with flexible scheduling, streaks, and daily reminders — built with React Native + Expo.

## Features

### Habits
- ✅ Create habits with custom emoji, color, category
- 📅 Flexible schedule: **Daily**, **Specific days**, or **X times/week**
- ⏰ Per-habit reminder at a custom time
- ✏️ Edit, archive, or delete habits any time

### Streaks & Gamification
- 🔥 **Streak tracking** per habit — consecutive completion days
- ⚡ **Streak multipliers**: 1.5× at 7d, 2× at 30d, 3× at 100d
- ⭐ **Points per completion** (boosted by streak multiplier)
- 🏆 **Level system** based on total XP (exponential curve)
- 🎉 **Perfect Day** bonus (+50 pts) when all habits done
- 🏅 **12 achievements** to unlock

### Today Screen
- Progress ring showing daily completion
- XP bar showing progress to next level
- Level badge
- One-tap check-off with spring animation

### Stats Screen
- Global activity heatmap (last 14 weeks, like GitHub)
- Best streak, total completions, this week
- Per-habit completion rate bars

## Getting Started

```bash
git clone https://github.com/MartynasCirvinskas/Momentum.git
cd Momentum
npm install
npx expo start
```

Press `a` for Android, `i` for iOS, or scan QR with Expo Go.

## Monetization

- **Free:** up to 3 habits
- **Pro ($2.99/mo):** unlimited habits, detailed analytics, custom sounds, widget
- IAP via [RevenueCat](https://revenuecat.com)

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | React Native 0.74 + Expo SDK 51 |
| Animations | React Native Reanimated 3 |
| Charts | react-native-svg (heatmap + progress ring) |
| Navigation | React Navigation v6 (bottom tabs + stack) |
| Storage | AsyncStorage (100% offline) |
| Notifications | expo-notifications (per-habit daily reminders) |
| Haptics | expo-haptics |

## License

MIT
