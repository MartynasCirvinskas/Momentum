import { Achievement } from '../types';

export const ALL_ACHIEVEMENTS: Omit<Achievement, 'unlockedAt'>[] = [
  { id: 'first_habit',    title: 'First Step',       description: 'Complete your first habit',    emoji: '🌱' },
  { id: 'streak_7',       title: 'Week Warrior',     description: '7-day streak on any habit',    emoji: '🔥' },
  { id: 'streak_30',      title: 'Month Master',     description: '30-day streak on any habit',   emoji: '⚡' },
  { id: 'streak_100',     title: 'Centurion',        description: '100-day streak on any habit',  emoji: '💎' },
  { id: 'perfect_day',    title: 'Perfect Day',      description: 'Complete all habits in a day', emoji: '⭐' },
  { id: 'perfect_week',   title: 'Perfect Week',     description: '7 perfect days in a row',      emoji: '🌟' },
  { id: 'level_5',        title: 'Getting Started',  description: 'Reach Level 5',                emoji: '🚀' },
  { id: 'level_10',       title: 'Momentum Builder', description: 'Reach Level 10',               emoji: '🏆' },
  { id: 'level_25',       title: 'Elite',            description: 'Reach Level 25',               emoji: '👑' },
  { id: 'completions_50', title: 'Half Century',     description: '50 total completions',         emoji: '🎯' },
  { id: 'completions_200',title: 'Habit Machine',    description: '200 total completions',        emoji: '🤖' },
  { id: 'habits_5',       title: 'Multi-Tasker',     description: 'Track 5 habits at once',       emoji: '🎪' },
];

export function checkAchievements(
  currentUnlocked: string[],
  stats: {
    totalCompletions: number;
    maxStreak: number;
    perfectDays: number;
    level: number;
    activeHabits: number;
  }
): string[] {
  const newUnlocks: string[] = [];

  const check = (id: string, condition: boolean) => {
    if (condition && !currentUnlocked.includes(id)) {
      newUnlocks.push(id);
    }
  };

  check('first_habit',    stats.totalCompletions >= 1);
  check('streak_7',       stats.maxStreak >= 7);
  check('streak_30',      stats.maxStreak >= 30);
  check('streak_100',     stats.maxStreak >= 100);
  check('perfect_day',    stats.perfectDays >= 1);
  check('perfect_week',   stats.perfectDays >= 7);
  check('level_5',        stats.level >= 5);
  check('level_10',       stats.level >= 10);
  check('level_25',       stats.level >= 25);
  check('completions_50', stats.totalCompletions >= 50);
  check('completions_200',stats.totalCompletions >= 200);
  check('habits_5',       stats.activeHabits >= 5);

  return newUnlocks;
}
