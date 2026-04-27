import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getTasks, getHabits, getHabitLogs, getMe } from '../api/api';
import {
  parseMeta, getMonthlySummary, calculateStreak,
  getWeeklyTaskAnalytics, getHabitWeeklyTrend, toDateStr,
} from '../utils/helpers';
import { getAchievements } from '../utils/achievements';
import WeeklyChart from '../components/WeeklyChart';

// ── CSV export helpers ─────────────────────────────────────────────────────
function downloadCSV(content, filename) {
  const blob = new Blob([content], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function buildTasksCSV(tasks) {
  const rows = tasks.map(t => {
    const m = parseMeta(t.description);
    return [
      `"${t.title.replace(/"/g, '""')}"`,
      m.type === 'break' ? 'Breaking Habit' : 'Task',
      `"${(m.tags || []).join(', ')}"`,
      m.completed ? 'Yes' : 'No',
      new Date(t.created_at).toLocaleDateString(),
      `"${(m.note || '').replace(/"/g, '""')}"`,
    ].join(',');
  });
  return ['Title,Type,Tags,Completed,Created,Notes', ...rows].join('\n');
}

function buildHabitsCSV(habits) {
  const rows = habits.map(h => {
    const m = parseMeta(h.description);
    return [
      `"${h.title.replace(/"/g, '""')}"`,
      m.type === 'break' ? 'Breaking' : 'Building',
      `"${(m.tags || []).join(', ')}"`,
      new Date(h.created_at).toLocaleDateString(),
    ].join(',');
  });
  return ['Title,Type,Tags,Created', ...rows].join('\n');
}

function StatCard({ label, value, color }) {
  return (
    <div className={`stat-card stat-card--${color}`}>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}

// Simple SVG bar for analytics rows
function MiniBar({ pct, color = 'var(--primary)' }) {
  return (
    <div className="analytics-bar-wrap">
      <div className="analytics-bar" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

function TaskCompletionChart({ tasks }) {
  const weeks = getWeeklyTaskAnalytics(tasks, 4);
  const maxTasks = Math.max(...weeks.map(w => w.tasksCreated), 1);

  return (
    <div className="analytics-table">
      {weeks.map(w => (
        <div key={w.weekLabel} className="analytics-row">
          <span className="analytics-week">{w.weekLabel}</span>
          <MiniBar pct={w.tasksCreated > 0 ? (w.tasksCreated / maxTasks) * 100 : 0} color="var(--primary)" />
          <span className="analytics-stat">
            {w.tasksCompleted}/{w.tasksCreated}
            <span className="analytics-pct"> {w.completionPct}%</span>
          </span>
        </div>
      ))}
      <div className="analytics-legend">
        <span className="analytics-legend-item">
          <span className="legend-dot tasks-dot" /> Tasks created → completed
        </span>
      </div>
    </div>
  );
}

function HabitTrendChart({ habitLogs }) {
  const weeks = getHabitWeeklyTrend(habitLogs, 4);
  const maxLogs = Math.max(...weeks.map(w => w.logsCount), 1);

  return (
    <div className="analytics-table">
      {weeks.map(w => (
        <div key={w.weekLabel} className="analytics-row">
          <span className="analytics-week">{w.weekLabel}</span>
          <MiniBar pct={(w.logsCount / maxLogs) * 100} color="var(--teal)" />
          <span className="analytics-stat">
            {w.logsCount} <span className="analytics-pct">logs</span>
          </span>
        </div>
      ))}
      <div className="analytics-legend">
        <span className="analytics-legend-item">
          <span className="legend-dot habits-dot" /> Habit logs per week
        </span>
      </div>
    </div>
  );
}

const HABIT_SUGGESTIONS = {
  Health:      'Drink 8 glasses of water daily',
  Fitness:     'Exercise for 30 minutes',
  School:      'Review notes for 20 minutes',
  Work:        "Plan tomorrow's top 3 tasks",
  Personal:    'Journal for 5 minutes',
  Finance:     'Review your weekly budget',
  'Self-Care': 'Meditate for 10 minutes',
};

function RecommendationsCard({ habits, logs, focusAreas }) {
  const today = new Date();

  // Flag habits not logged in 3+ days
  const flagged = habits.filter(h => {
    const habitLogs = logs.filter(l => l.habit_id === h.id);
    if (habitLogs.length === 0) {
      const daysSinceCreated = (today - new Date(h.created_at)) / 86400000;
      return daysSinceCreated >= 3;
    }
    const lastDate = habitLogs
      .map(l => toDateStr(l.completion_date))
      .sort()
      .pop();
    return (today - new Date(lastDate + 'T12:00:00')) / 86400000 >= 3;
  });

  // Suggest habits based on focus areas if user has few habits
  const suggestions = habits.length < 5
    ? focusAreas
        .filter(area => HABIT_SUGGESTIONS[area])
        .slice(0, 2)
        .map(area => ({ area, text: HABIT_SUGGESTIONS[area] }))
    : [];

  if (flagged.length === 0 && suggestions.length === 0) return null;

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Insights</h2>
      </div>
      <div className="reco-list">
        {flagged.map(h => (
          <div key={h.id} className="reco-item reco-item--warn">
            <span className="reco-icon">⚠️</span>
            <span><strong>{h.title}</strong> hasn't been logged in 3+ days</span>
          </div>
        ))}
        {suggestions.map(({ area, text }) => (
          <div key={area} className="reco-item reco-item--tip">
            <span className="reco-icon">💡</span>
            <span>Based on your <strong>{area}</strong> focus: try "<em>{text}</em>"</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AchievementsCard({ tasks, habits, logs }) {
  const badges = getAchievements(tasks, habits, logs);
  const earned = badges.filter(b => b.earned).length;
  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Achievements</h2>
        <span className="card-subtitle">{earned} / {badges.length} earned</span>
      </div>
      <div className="achievement-grid">
        {badges.map(b => (
          <div key={b.id} className={`achievement-badge ${b.earned ? 'achievement-badge--earned' : 'achievement-badge--locked'}`}>
            <span className="achievement-icon">{b.icon}</span>
            <span className="achievement-label">{b.label}</span>
            <span className="achievement-desc">{b.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function NotificationsButton() {
  const [status, setStatus] = useState(Notification.permission);

  const enable = () => {
    Notification.requestPermission().then(p => setStatus(p));
  };

  if (!('Notification' in window)) return null;
  if (status === 'granted') return (
    <span className="notif-enabled-badge">🔔 Reminders on</span>
  );
  if (status === 'denied') return (
    <span className="notif-enabled-badge notif-enabled-badge--off">🔕 Blocked in browser</span>
  );
  return (
    <button className="btn btn-ghost" onClick={enable}>
      🔔 Enable Reminders
    </button>
  );
}

function HomePage() {
  const [user,       setUser]       = useState(null);
  const [tasks,      setTasks]      = useState([]);
  const [habits,     setHabits]     = useState([]);
  const [habitLogs,  setHabitLogs]  = useState([]);
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    Promise.all([getMe(), getTasks(), getHabits(), getHabitLogs()])
      .then(([u, t, h, hl]) => {
        setUser(u);
        setTasks(t);
        setHabits(h);
        setHabitLogs(hl);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading">Loading…</div>;

  const completedTasks  = tasks.filter(t => parseMeta(t.description).completed);
  const activeTasks     = tasks.filter(t => !parseMeta(t.description).completed);
  const bestStreak      = habits.reduce((best, h) => Math.max(best, calculateStreak(habitLogs, h.id)), 0);
  const monthly         = getMonthlySummary(tasks, habitLogs);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  // Personalized tip based on onboarding goals
  const userGoals = (() => {
    try { return JSON.parse(user?.goals || '{}'); } catch { return {}; }
  })();
  const focusAreas = userGoals.focusAreas || [];

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">{greeting()}, {user?.username || 'there'}!</h1>
          <p className="page-subtitle">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            {focusAreas.length > 0 && (
              <span className="focus-areas-hint"> · Focused on: {focusAreas.join(', ')}</span>
            )}
          </p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="stats-row">
        <StatCard label="Total Tasks"   value={tasks.length}          color="indigo" />
        <StatCard label="Completed"      value={completedTasks.length}  color="green"  />
        <StatCard label="Active Habits"  value={habits.length}          color="teal"   />
        <StatCard label="Best Streak"    value={`${bestStreak}d`}       color="amber"  />
      </div>

      {/* Recommendations */}
      <RecommendationsCard habits={habits} logs={habitLogs} focusAreas={focusAreas} />

      {/* Achievements */}
      <AchievementsCard tasks={tasks} habits={habits} logs={habitLogs} />

      {/* Weekly Activity */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Weekly Activity</h2>
          <span className="card-subtitle">Last 7 days</span>
        </div>
        <WeeklyChart tasks={tasks} habitLogs={habitLogs} />
      </div>

      {/* Analytics — completion rate + habit trend */}
      <div className="two-col">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Task Completion Rate</h2>
            <span className="card-subtitle">Last 4 weeks</span>
          </div>
          <TaskCompletionChart tasks={tasks} />
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Habit Performance</h2>
            <span className="card-subtitle">Logs per week</span>
          </div>
          <HabitTrendChart habitLogs={habitLogs} />
        </div>
      </div>

      {/* Two-column: Monthly Summary + Quick Actions */}
      <div className="two-col">
        {/* Monthly Summary */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">{monthly.monthName}</h2>
          </div>
          <div className="monthly-grid">
            <div className="monthly-stat">
              <span className="monthly-num">{monthly.tasksCreated}</span>
              <span className="monthly-lbl">Tasks Added</span>
            </div>
            <div className="monthly-stat">
              <span className="monthly-num">{monthly.tasksCompleted}</span>
              <span className="monthly-lbl">Completed</span>
            </div>
            <div className="monthly-stat">
              <span className="monthly-num">{monthly.habitDays}</span>
              <span className="monthly-lbl">Active Days</span>
            </div>
            <div className="monthly-stat">
              <span className="monthly-num">{monthly.consistencyPct}%</span>
              <span className="monthly-lbl">Consistency</span>
            </div>
          </div>
          <div className="consistency-bar-wrap">
            <div className="consistency-bar" style={{ width: `${monthly.consistencyPct}%` }} />
          </div>
          <p className="monthly-note">
            {monthly.habitDays} of {monthly.daysElapsed} days this month
          </p>
        </div>

        {/* Quick overview */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Quick Overview</h2>
          </div>
          <div className="overview-list">
            <div className="overview-row">
              <span>Active tasks</span>
              <span className="badge badge--indigo">{activeTasks.length}</span>
            </div>
            <div className="overview-row">
              <span>Habits tracking</span>
              <span className="badge badge--teal">{habits.length}</span>
            </div>
            <div className="overview-row">
              <span>Logs this month</span>
              <span className="badge badge--amber">{monthly.habitDays} days</span>
            </div>
          </div>
          <div className="quick-links">
            <Link to="/tasks"  className="quick-link quick-link--indigo">Go to Tasks →</Link>
            <Link to="/habits" className="quick-link quick-link--teal">Go to Habits →</Link>
          </div>
        </div>
      </div>
      {/* Export & Notifications */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Data & Reminders</h2>
        </div>
        <div className="export-row">
          <button className="btn btn-ghost" onClick={() => downloadCSV(buildTasksCSV(tasks), 'tasks.csv')}>
            ⬇ Export Tasks CSV
          </button>
          <button className="btn btn-ghost" onClick={() => downloadCSV(buildHabitsCSV(habits), 'habits.csv')}>
            ⬇ Export Habits CSV
          </button>
          <NotificationsButton />
        </div>
      </div>
    </div>
  );
}

export default HomePage;
