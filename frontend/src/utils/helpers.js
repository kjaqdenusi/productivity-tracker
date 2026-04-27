// ---------- Meta / description serialization ----------

// Tasks and habits store a JSON blob in the description field so we can
// persist type and (for tasks) completion state without a schema change.

export function parseMeta(description) {
  if (!description) return { type: 'task', note: '', completed: false };
  try {
    const parsed = JSON.parse(description);
    return { type: 'task', note: '', completed: false, ...parsed };
  } catch {
    // Legacy plain-text description
    return { type: 'task', note: description, completed: false };
  }
}

export function parseHabitMeta(description) {
  if (!description) return { type: 'build', note: '' };
  try {
    const parsed = JSON.parse(description);
    return { type: 'build', note: '', ...parsed };
  } catch {
    return { type: 'build', note: description };
  }
}

export function serializeMeta(meta) {
  return JSON.stringify(meta);
}

// ---------- Date helpers ----------

export function getLast7Days() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().slice(0, 10);
  });
}

export function toDateStr(value) {
  if (!value) return '';
  return String(value).slice(0, 10);
}

export function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export function relativeDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(toDateStr(dateStr) + 'T12:00:00');
  const now = new Date();
  const diffDays = Math.floor((now - date) / 86400000);
  if (diffDays === 0) return 'today';
  if (diffDays === 1) return 'yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) > 1 ? 's' : ''} ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// ---------- Streak / habit analytics ----------

export function calculateStreak(logs, habitId) {
  const dates = new Set(
    logs.filter(l => l.habit_id === habitId).map(l => toDateStr(l.completion_date))
  );
  if (dates.size === 0) return 0;

  const today = todayStr();
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  // Allow streak to still count if today hasn't been logged yet
  let cursor = dates.has(today) ? today : (dates.has(yesterday) ? yesterday : null);
  if (!cursor) return 0;

  let streak = 0;
  let d = new Date(cursor + 'T12:00:00');
  while (dates.has(d.toISOString().slice(0, 10))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function isLoggedToday(logs, habitId) {
  const today = todayStr();
  return logs.some(l => l.habit_id === habitId && toDateStr(l.completion_date) === today);
}

export function getWeeklyStatus(logs, habitId) {
  const last7 = getLast7Days();
  const dates = new Set(
    logs.filter(l => l.habit_id === habitId).map(l => toDateStr(l.completion_date))
  );
  return last7.map(day => ({ day, logged: dates.has(day) }));
}

export function getBestStreak(logs, habitId) {
  const dates = Array.from(
    new Set(logs.filter(l => l.habit_id === habitId).map(l => toDateStr(l.completion_date)))
  ).sort();

  if (dates.length === 0) return 0;

  let best = 1;
  let current = 1;
  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1] + 'T12:00:00');
    const curr = new Date(dates[i] + 'T12:00:00');
    const diff = Math.round((curr - prev) / 86400000);
    if (diff === 1) {
      current++;
      best = Math.max(best, current);
    } else {
      current = 1;
    }
  }
  return best;
}

// ---------- Analytics ----------

// Returns last N weeks as { weekLabel, tasksCreated, tasksCompleted, completionPct }
export function getWeeklyTaskAnalytics(tasks, weeksBack = 4) {
  const result = [];
  const now = new Date();

  for (let w = weeksBack - 1; w >= 0; w--) {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay() - w * 7);
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const weekTasks = tasks.filter(t => {
      const d = new Date(toDateStr(t.created_at) + 'T12:00:00');
      return d >= weekStart && d <= weekEnd;
    });

    const completed = weekTasks.filter(t => parseMeta(t.description).completed).length;
    const total = weekTasks.length;

    const label = weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    result.push({
      weekLabel: w === 0 ? 'This week' : label,
      tasksCreated: total,
      tasksCompleted: completed,
      completionPct: total > 0 ? Math.round((completed / total) * 100) : 0,
    });
  }
  return result;
}

// Returns last N weeks of habit log counts per week
export function getHabitWeeklyTrend(logs, weeksBack = 4) {
  const result = [];
  const now = new Date();

  for (let w = weeksBack - 1; w >= 0; w--) {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay() - w * 7);
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const count = logs.filter(l => {
      const d = new Date(toDateStr(l.completion_date) + 'T12:00:00');
      return d >= weekStart && d <= weekEnd;
    }).length;

    const label = weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    result.push({ weekLabel: w === 0 ? 'This week' : label, logsCount: count });
  }
  return result;
}

// ---------- Insights / recommendations ----------

export function getInsights(tasks, habits, habitLogs) {
  const insights = [];
  const now = new Date();

  // 1. Overload — too many active tasks
  const activeTasks = tasks.filter(t => !parseMeta(t.description).completed);
  if (activeTasks.length > 10) {
    insights.push({
      type: 'warn',
      message: `You have ${activeTasks.length} active tasks. Consider completing or removing some before adding more.`,
    });
  }

  // 2. Falling completion rate week-over-week
  const weeks = getWeeklyTaskAnalytics(tasks, 3);
  if (weeks.length >= 2) {
    const prev = weeks[weeks.length - 2];
    const curr = weeks[weeks.length - 1];
    if (prev.tasksCreated > 0 && curr.completionPct < prev.completionPct - 20) {
      insights.push({
        type: 'warn',
        message: `Task completion dropped from ${prev.completionPct}% to ${curr.completionPct}% this week. Try breaking tasks into smaller steps.`,
      });
    }
  }

  // 3. Struggling habits — logged at least once but < 3 of last 7 days
  const last7 = getLast7Days();
  habits.forEach(h => {
    const logsThisWeek = habitLogs.filter(l =>
      l.habit_id === h.id && last7.includes(toDateStr(l.completion_date))
    ).length;
    if (logsThisWeek > 0 && logsThisWeek < 3) {
      insights.push({
        type: 'warn',
        message: `"${h.title}" was only logged ${logsThisWeek}/7 days this week. Try pairing it with an existing routine.`,
      });
    }
  });

  // 4. Streak at risk — after noon, not logged today, but streak >= 3
  if (now.getHours() >= 12) {
    habits.forEach(h => {
      const streak = calculateStreak(habitLogs, h.id);
      const loggedToday = isLoggedToday(habitLogs, h.id);
      if (!loggedToday && streak >= 3) {
        insights.push({
          type: 'urgent',
          message: `"${h.title}" — your ${streak}-day streak is at risk. Log it before midnight.`,
        });
      }
    });
  }

  // 5. Positive — on a roll
  const longestActive = habits.reduce((best, h) => Math.max(best, calculateStreak(habitLogs, h.id)), 0);
  if (longestActive >= 7) {
    insights.push({
      type: 'success',
      message: `${longestActive}-day streak active. Consistency like this compounds over time.`,
    });
  }

  return insights;
}

// ---------- Monthly summary ----------

export function getMonthlySummary(tasks, habitLogs) {
  const now = new Date();
  const monthStr = now.toISOString().slice(0, 7);

  const monthTasks = tasks.filter(t => toDateStr(t.created_at).slice(0, 7) === monthStr);
  const completedTasks = monthTasks.filter(t => parseMeta(t.description).completed);

  const monthLogs = habitLogs.filter(l => toDateStr(l.completion_date).slice(0, 7) === monthStr);
  const uniqueActiveDays = new Set(monthLogs.map(l => toDateStr(l.completion_date))).size;
  const daysElapsed = now.getDate();

  return {
    monthName: now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    tasksCreated: monthTasks.length,
    tasksCompleted: completedTasks.length,
    habitDays: uniqueActiveDays,
    daysElapsed,
    consistencyPct: daysElapsed > 0 ? Math.round((uniqueActiveDays / daysElapsed) * 100) : 0,
  };
}
