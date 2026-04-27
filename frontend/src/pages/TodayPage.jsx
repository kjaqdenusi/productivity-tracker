import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getTasks, getHabits, getHabitLogs, getMe, updateTask, logHabit } from '../api/api';
import {
  parseMeta, serializeMeta, todayStr, isLoggedToday,
  calculateStreak, getInsights,
} from '../utils/helpers';

// ── Greeting ──────────────────────────────────────────────────────────────────

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

// ── Day score (header right) ──────────────────────────────────────────────────

function DayScore({ overdue, dueToday, unlogged }) {
  const total = overdue + dueToday + unlogged;
  if (total === 0) {
    return <span className="day-score-clear">All clear</span>;
  }
  return (
    <div className="day-score">
      {overdue  > 0 && <span className="day-score-item day-score-item--danger">{overdue} overdue</span>}
      {dueToday > 0 && <span className="day-score-item">{dueToday} due today</span>}
      {unlogged > 0 && <span className="day-score-item day-score-item--habit">{unlogged} habits</span>}
    </div>
  );
}

// ── Section wrapper ───────────────────────────────────────────────────────────

function Section({ title, count, variant, children }) {
  return (
    <div className={`today-section${variant ? ` today-section--${variant}` : ''}`}>
      <div className="today-section-header">
        <span className="today-section-title">{title}</span>
        <span className="today-section-count">{count}</span>
      </div>
      <div>{children}</div>
    </div>
  );
}

// ── Quick task row ────────────────────────────────────────────────────────────

function QuickTaskRow({ task, onComplete, isCompleting }) {
  const meta        = parseMeta(task.description);
  const today       = todayStr();
  const isOverdue   = meta.due_date && meta.due_date < today;
  const overdueDays = isOverdue
    ? Math.floor((new Date() - new Date(meta.due_date + 'T12:00:00')) / 86400000)
    : 0;

  return (
    <div className={`quick-row${isOverdue ? ' quick-row--overdue' : ''}${isCompleting ? ' quick-row--completing' : ''}`}>
      <button
        className="quick-check"
        onClick={() => onComplete(task)}
        disabled={isCompleting}
        aria-label="Mark complete"
      >
        {isCompleting && <span className="check-anim">✓</span>}
      </button>
      <div className="quick-body">
        <span className="quick-title">{task.title}</span>
        <span className={`quick-meta${isOverdue ? ' quick-meta--danger' : ''}`}>
          {isOverdue
            ? `${overdueDays} day${overdueDays !== 1 ? 's' : ''} overdue`
            : 'Due today'}
          {meta.due_time ? ` · ${meta.due_time}` : ''}
        </span>
      </div>
      {meta.tags?.length > 0 && (
        <span className="tag-pill">{meta.tags[0]}</span>
      )}
    </div>
  );
}

// ── Quick habit row ───────────────────────────────────────────────────────────

function QuickHabitRow({ habit, logs, onLog, isLogging }) {
  const streak = calculateStreak(logs, habit.id);

  return (
    <div className={`quick-row${isLogging ? ' quick-row--completing' : ''}`}>
      <button
        className="quick-log-btn"
        onClick={() => onLog(habit)}
        disabled={isLogging}
      >
        {isLogging ? '✓' : 'Log'}
      </button>
      <div className="quick-body">
        <span className="quick-title">{habit.title}</span>
        {streak > 0 && (
          <span className="quick-meta streak-meta">
            🔥 {streak} day streak{[7, 14, 21, 30, 60, 90].includes(streak + 1)
              ? ` — ${streak + 1} tomorrow!`
              : " — don't break it"}
          </span>
        )}
      </div>
    </div>
  );
}

// ── All clear banner ──────────────────────────────────────────────────────────

function AllClearBanner() {
  return (
    <div className="all-clear">
      <div className="all-clear-icon">✦</div>
      <p className="all-clear-title">You're all caught up.</p>
      <p className="all-clear-sub">Everything logged, nothing overdue. That's a good day.</p>
    </div>
  );
}

// ── First-use empty state ─────────────────────────────────────────────────────

function FirstDayEmpty() {
  return (
    <div className="today-empty">
      <p className="today-empty-title">Nothing here yet.</p>
      <p className="today-empty-sub">Add your first task or habit to get started.</p>
      <div className="today-empty-actions">
        <Link to="/tasks"  className="btn btn-primary">Add a Task</Link>
        <Link to="/habits" className="btn btn-ghost">Add a Habit</Link>
      </div>
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function TodaySkeleton() {
  return (
    <div className="page">
      <div style={{ marginBottom: '0.25rem' }}>
        <div className="skeleton skeleton-line skeleton-line--title" style={{ width: 200, marginBottom: 8 }} />
        <div className="skeleton skeleton-line skeleton-line--short" style={{ width: 160 }} />
      </div>
      {[1, 2].map(s => (
        <div key={s} className="today-section">
          <div className="today-section-header">
            <div className="skeleton skeleton-line" style={{ width: 90, height: 14 }} />
          </div>
          {[1, 2].map(r => (
            <div key={r} className="skeleton-row">
              <div className="skeleton skeleton-circle" style={{ width: 26, height: 26 }} />
              <div className="skeleton-body">
                <div className="skeleton skeleton-line" />
                <div className="skeleton skeleton-line skeleton-line--short" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// ── Toast stack ───────────────────────────────────────────────────────────────

function ToastStack({ items }) {
  if (items.length === 0) return null;
  return (
    <div className="toast-stack">
      {items.map(u => (
        <div key={u.id} className="toast">
          <span className="toast-text">
            Completed: <strong>{u.label}</strong>
          </span>
          <button className="toast-undo" onClick={u.revert}>Undo</button>
        </div>
      ))}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

function TodayPage() {
  const [user,       setUser]       = useState(null);
  const [tasks,      setTasks]      = useState([]);
  const [habits,     setHabits]     = useState([]);
  const [habitLogs,  setHabitLogs]  = useState([]);
  const [loading,    setLoading]    = useState(true);

  // Optimistic pending sets
  const [pendingComplete,  setPendingComplete]  = useState(new Set());
  const [pendingLogHabits, setPendingLogHabits] = useState(new Set());
  const [justCompleting,   setJustCompleting]   = useState(new Set());

  const [undoQueue, setUndoQueue] = useState([]);

  useEffect(() => {
    Promise.all([getMe(), getTasks(), getHabits(), getHabitLogs()])
      .then(([u, t, h, hl]) => { setUser(u); setTasks(t); setHabits(h); setHabitLogs(hl); })
      .finally(() => setLoading(false));
  }, []);

  const today = todayStr();

  const overdueTasks    = tasks.filter(t => {
    const m = parseMeta(t.description);
    return !m.completed && m.due_date && m.due_date < today && !pendingComplete.has(t.id);
  });
  const dueTodayTasks   = tasks.filter(t => {
    const m = parseMeta(t.description);
    return !m.completed && m.due_date === today && !pendingComplete.has(t.id);
  });
  const unloggedHabits  = habits.filter(h =>
    !isLoggedToday(habitLogs, h.id) && !pendingLogHabits.has(h.id)
  );

  const userGoals  = (() => { try { return JSON.parse(user?.goals || '{}'); } catch { return {}; } })();
  const focusAreas = userGoals.focusAreas || [];
  const insights   = getInsights(tasks, habits, habitLogs);
  const urgents    = insights.filter(i => i.type === 'urgent');

  const handleCompleteTask = (task) => {
    // Show animation briefly, then hide
    setJustCompleting(prev => new Set([...prev, task.id]));
    setTimeout(() => {
      setPendingComplete(prev => new Set([...prev, task.id]));
      setJustCompleting(prev => { const s = new Set(prev); s.delete(task.id); return s; });
    }, 450);

    const timerId = setTimeout(async () => {
      try {
        const meta    = parseMeta(task.description);
        const updated = { ...meta, completed: true };
        await updateTask(task.id, task.title, serializeMeta(updated));
        setTasks(prev => prev.map(t =>
          t.id === task.id ? { ...t, description: serializeMeta(updated) } : t
        ));
      } catch {
        setPendingComplete(prev => { const s = new Set(prev); s.delete(task.id); return s; });
      }
      setUndoQueue(prev => prev.filter(u => u.id !== `task-${task.id}`));
    }, 4500);

    setUndoQueue(prev => [...prev, {
      id:     `task-${task.id}`,
      label:  task.title,
      revert: () => {
        clearTimeout(timerId);
        setPendingComplete(prev  => { const s = new Set(prev);  s.delete(task.id); return s; });
        setUndoQueue(prev => prev.filter(u => u.id !== `task-${task.id}`));
      },
    }]);
  };

  const handleLogHabit = (habit) => {
    setJustCompleting(prev => new Set([...prev, habit.id]));
    setTimeout(() => {
      setPendingLogHabits(prev => new Set([...prev, habit.id]));
      setJustCompleting(prev => { const s = new Set(prev); s.delete(habit.id); return s; });
    }, 450);

    const timerId = setTimeout(async () => {
      try {
        await logHabit(habit.id, today);
        setHabitLogs(prev => [...prev, { habit_id: habit.id, completion_date: today }]);
      } catch {
        setPendingLogHabits(prev => { const s = new Set(prev); s.delete(habit.id); return s; });
      }
      setUndoQueue(prev => prev.filter(u => u.id !== `habit-${habit.id}`));
    }, 4500);

    setUndoQueue(prev => [...prev, {
      id:     `habit-${habit.id}`,
      label:  habit.title,
      revert: () => {
        clearTimeout(timerId);
        setPendingLogHabits(prev => { const s = new Set(prev); s.delete(habit.id); return s; });
        setUndoQueue(prev => prev.filter(u => u.id !== `habit-${habit.id}`));
      },
    }]);
  };

  if (loading) return <TodaySkeleton />;

  const hasAnything = tasks.length > 0 || habits.length > 0;
  const allClear    = hasAnything && overdueTasks.length === 0 && dueTodayTasks.length === 0 && unloggedHabits.length === 0;

  return (
    <div className="page">

      {/* Header */}
      <div className="today-header">
        <div>
          <h1 className="page-title">{greeting()}, {user?.username || 'there'}.</h1>
          <p className="page-subtitle">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            {focusAreas.length > 0 && (
              <span className="focus-areas-hint"> · {focusAreas.join(', ')}</span>
            )}
          </p>
        </div>
        <DayScore
          overdue={overdueTasks.length}
          dueToday={dueTodayTasks.length}
          unlogged={unloggedHabits.length}
        />
      </div>

      {/* Urgent insight bars */}
      {urgents.map((ins, idx) => (
        <div key={idx} className="insight-bar insight-bar--urgent">
          <span>⚠</span> {ins.message}
        </div>
      ))}

      {/* No tasks/habits yet */}
      {!hasAnything && <FirstDayEmpty />}

      {/* All clear */}
      {allClear && <AllClearBanner />}

      {/* Overdue */}
      {overdueTasks.length > 0 && (
        <Section title="Overdue" count={overdueTasks.length} variant="danger">
          {overdueTasks.map(task => (
            <QuickTaskRow
              key={task.id}
              task={task}
              onComplete={handleCompleteTask}
              isCompleting={justCompleting.has(task.id)}
            />
          ))}
        </Section>
      )}

      {/* Due today */}
      {dueTodayTasks.length > 0 && (
        <Section title="Due Today" count={dueTodayTasks.length}>
          {dueTodayTasks.map(task => (
            <QuickTaskRow
              key={task.id}
              task={task}
              onComplete={handleCompleteTask}
              isCompleting={justCompleting.has(task.id)}
            />
          ))}
        </Section>
      )}

      {/* Habits to log */}
      {unloggedHabits.length > 0 && (
        <Section title="Habits — Log Today" count={unloggedHabits.length} variant="habit">
          {unloggedHabits.map(habit => (
            <QuickHabitRow
              key={habit.id}
              habit={habit}
              logs={habitLogs}
              onLog={handleLogHabit}
              isLogging={justCompleting.has(habit.id)}
            />
          ))}
        </Section>
      )}

      <ToastStack items={undoQueue} />
    </div>
  );
}

export default TodayPage;
