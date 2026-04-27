import { parseMeta, calculateStreak, getMonthlySummary } from './helpers';

const ACHIEVEMENTS = [
  {
    id: 'first_task',
    icon: '✅',
    label: 'First Step',
    desc: 'Complete your first task',
    check: (tasks) =>
      tasks.filter(t => parseMeta(t.description).completed).length >= 1,
  },
  {
    id: 'tasks_10',
    icon: '⚡',
    label: '10 Tasks Done',
    desc: 'Complete 10 tasks',
    check: (tasks) =>
      tasks.filter(t => parseMeta(t.description).completed).length >= 10,
  },
  {
    id: 'tasks_50',
    icon: '🏆',
    label: 'Completed 50 Tasks',
    desc: 'Complete 50 tasks',
    check: (tasks) =>
      tasks.filter(t => parseMeta(t.description).completed).length >= 50,
  },
  {
    id: 'streak_3',
    icon: '🔥',
    label: '3-Day Streak',
    desc: 'Log a habit 3 days in a row',
    check: (tasks, habits, logs) =>
      habits.some(h => calculateStreak(logs, h.id) >= 3),
  },
  {
    id: 'streak_7',
    icon: '🔥🔥',
    label: '7-Day Streak',
    desc: 'Log a habit 7 days in a row',
    check: (tasks, habits, logs) =>
      habits.some(h => calculateStreak(logs, h.id) >= 7),
  },
  {
    id: 'streak_30',
    icon: '🌟',
    label: '30-Day Streak',
    desc: 'Log a habit 30 days in a row',
    check: (tasks, habits, logs) =>
      habits.some(h => calculateStreak(logs, h.id) >= 30),
  },
  {
    id: 'habit_builder',
    icon: '🌱',
    label: 'Habit Builder',
    desc: 'Track 5 habits at once',
    check: (tasks, habits) => habits.length >= 5,
  },
  {
    id: 'monthly_grind',
    icon: '📅',
    label: 'Monthly Grind',
    desc: 'Log habits 20+ days this month',
    check: (tasks, habits, logs) =>
      getMonthlySummary(tasks, logs).habitDays >= 20,
  },
];

export function getAchievements(tasks, habits, logs) {
  return ACHIEVEMENTS.map(a => ({
    ...a,
    earned: a.check(tasks, habits, logs),
  }));
}
