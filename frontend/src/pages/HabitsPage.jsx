import React, { useState, useEffect } from 'react';
import { getHabits, createHabit, deleteHabit, logHabit, getHabitLogs } from '../api/api';

function downloadCSV(content, filename) {
  const blob = new Blob([content], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
import {
  parseHabitMeta, serializeMeta,
  calculateStreak, getBestStreak, isLoggedToday, getWeeklyStatus,
  relativeDate, todayStr, getMonthlySummary, toDateStr,
} from '../utils/helpers';

const TAGS = ['Health', 'School', 'Work', 'Personal', 'Finance', 'Fitness', 'Self-Care'];

function TagChips({ selected, onToggle }) {
  return (
    <div className="tag-chips">
      {TAGS.map(tag => (
        <button
          key={tag}
          type="button"
          className={`tag-chip ${selected.includes(tag) ? 'tag-chip--on' : ''}`}
          onClick={() => onToggle(tag)}
        >
          {tag}
        </button>
      ))}
    </div>
  );
}

// ── Add habit panel ───────────────────────────────────────────────────────────
function AddHabitPanel({ onAdd, onClose }) {
  const [title,  setTitle]  = useState('');
  const [type,   setType]   = useState('build');
  const [note,   setNote]   = useState('');
  const [tags,   setTags]   = useState([]);
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState('');

  const toggleTag = (tag) =>
    setTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setError('');
    try {
      await onAdd(title.trim(), serializeMeta({ type, note: note.trim(), tags }));
      setTitle(''); setNote(''); setType('build'); setTags([]);
      onClose();
    } catch {
      setError('Failed to add habit.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h3>New Habit</h3>
        <button className="icon-btn" onClick={onClose}>✕</button>
      </div>
      <form onSubmit={handleSubmit} className="panel-form">
        <label className="form-label">What kind of habit?</label>
        <div className="type-options">
          <label className={`type-option ${type === 'build' ? 'selected' : ''}`}>
            <input type="radio" name="type" value="build" checked={type === 'build'} onChange={() => setType('build')} />
            <span>Build a good habit</span>
          </label>
          <label className={`type-option ${type === 'break' ? 'selected' : ''}`}>
            <input type="radio" name="type" value="break" checked={type === 'break'} onChange={() => setType('break')} />
            <span>Break a bad habit</span>
          </label>
        </div>

        <label className="form-label">
          {type === 'build' ? 'What habit do you want to build?' : 'What habit do you want to break?'}
        </label>
        <input
          className="form-input"
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder={type === 'build' ? 'e.g. Read for 20 minutes' : 'e.g. Stop eating junk food'}
          autoFocus
        />

        <label className="form-label">Category tags</label>
        <TagChips selected={tags} onToggle={toggleTag} />

        <label className="form-label">Notes (optional)</label>
        <textarea
          className="form-input form-textarea"
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="Why is this habit important to you?"
          rows={2}
        />

        {error && <p className="inline-error">{error}</p>}
        <div className="panel-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-teal" disabled={saving}>
            {saving ? 'Saving…' : 'Add Habit'}
          </button>
        </div>
      </form>
    </div>
  );
}

// ── Habit card ────────────────────────────────────────────────────────────────
function HabitCard({ habit, logs, onLog, onDelete }) {
  const meta       = parseHabitMeta(habit.description);
  const streak     = calculateStreak(logs, habit.id);
  const best       = getBestStreak(logs, habit.id);
  const loggedToday = isLoggedToday(logs, habit.id);
  const weekDays   = getWeeklyStatus(logs, habit.id);
  const [logging,  setLogging]  = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleLog = async () => {
    setLogging(true);
    try { await onLog(habit.id, todayStr()); } finally { setLogging(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await onDelete(habit.id); } finally { setDeleting(false); }
  };

  return (
    <div className={`habit-card ${loggedToday ? 'habit-card--done' : ''}`}>
      <div className="habit-card-top">
        <div className="habit-info">
          <div className="habit-badge-row">
            <span className={`badge ${meta.type === 'break' ? 'badge--orange' : 'badge--teal'}`}>
              {meta.type === 'break' ? 'Breaking' : 'Building'}
            </span>
            {meta.tags && meta.tags.map(tag => (
              <span key={tag} className="tag-badge">{tag}</span>
            ))}
          </div>
          <h3 className="habit-name">{habit.title}</h3>
          {meta.note && <p className="habit-note">{meta.note}</p>}
          <span className="meta-date">Since {relativeDate(habit.created_at)}</span>
        </div>

        <div className="habit-stats">
          <div className="streak-block">
            <span className="streak-num">{streak}</span>
            <span className="streak-lbl">Current streak</span>
          </div>
          <div className="streak-block">
            <span className="streak-num">{best}</span>
            <span className="streak-lbl">Best streak</span>
          </div>
        </div>
      </div>

      {/* Weekly dots */}
      <div className="week-dots">
        {weekDays.map(({ day, logged }) => (
          <div key={day} className="week-dot-wrap">
            <div className={`week-dot ${logged ? 'week-dot--logged' : ''}`} title={day} />
            <span className="week-dot-label">
              {new Date(day + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'narrow' })}
            </span>
          </div>
        ))}
      </div>

      <div className="habit-actions">
        <button
          className={`btn ${loggedToday ? 'btn-done' : 'btn-primary btn-teal'}`}
          onClick={handleLog}
          disabled={loggedToday || logging}
        >
          {loggedToday ? '✓ Logged today' : logging ? 'Logging…' : 'Log Today'}
        </button>
        <button className="icon-btn danger-btn" onClick={handleDelete} disabled={deleting} title="Delete habit">
          Delete
        </button>
      </div>
    </div>
  );
}

// ── Monthly consistency mini-chart ────────────────────────────────────────────
function MonthlyChart({ habitLogs }) {
  const now    = new Date();
  const days   = now.getDate();
  const month  = now.toISOString().slice(0, 7);
  const logged = new Set(
    habitLogs
      .filter(l => toDateStr(l.completion_date).slice(0, 7) === month)
      .map(l => toDateStr(l.completion_date))
  );

  return (
    <div className="month-dots">
      {Array.from({ length: days }, (_, i) => {
        const d  = `${month}-${String(i + 1).padStart(2, '0')}`;
        const on = logged.has(d);
        return <div key={d} className={`month-dot ${on ? 'month-dot--on' : ''}`} title={d} />;
      })}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
function HabitsPage() {
  const [habits,    setHabits]    = useState([]);
  const [logs,      setLogs]      = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');
  const [showPanel, setShowPanel] = useState(false);
  const [tagFilter, setTagFilter] = useState('');

  const fetchAll = () =>
    Promise.all([getHabits(), getHabitLogs()])
      .then(([h, l]) => { setHabits(h); setLogs(l); })
      .catch(() => setError('Failed to load habits.'))
      .finally(() => setLoading(false));

  useEffect(() => { fetchAll(); }, []);

  const handleAdd = async (title, desc) => {
    await createHabit(title, desc);
    await fetchAll();
  };

  const handleLog = async (id, date) => {
    await logHabit(id, date);
    const updated = await getHabitLogs();
    setLogs(updated);
  };

  const handleDelete = async (id) => {
    await deleteHabit(id);
    setHabits(prev => prev.filter(h => h.id !== id));
  };

  const monthly = getMonthlySummary([], logs);

  const usedTags = [...new Set(habits.flatMap(h => parseHabitMeta(h.description).tags || []))];

  const filteredHabits = tagFilter
    ? habits.filter(h => (parseHabitMeta(h.description).tags || []).includes(tagFilter))
    : habits;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Habits</h1>
          <p className="page-subtitle">{habits.length} habit{habits.length !== 1 ? 's' : ''} tracking</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            className="btn btn-ghost"
            onClick={() => {
              const rows = habits.map(h => {
                const m = parseHabitMeta(h.description);
                return [`"${h.title.replace(/"/g,'""')}"`, m.type === 'break' ? 'Breaking' : 'Building', `"${(m.tags||[]).join(', ')}"`, new Date(h.created_at).toLocaleDateString()].join(',');
              });
              downloadCSV(['Title,Type,Tags,Created', ...rows].join('\n'), 'habits.csv');
            }}
          >
            ⬇ Export CSV
          </button>
          <button className="btn btn-primary btn-teal" onClick={() => setShowPanel(true)}>+ Add Habit</button>
        </div>
      </div>

      {showPanel && <AddHabitPanel onAdd={handleAdd} onClose={() => setShowPanel(false)} />}

      {/* Monthly overview */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">{monthly.monthName} — Monthly Consistency</h2>
          <span className="card-subtitle">{monthly.consistencyPct}% consistency</span>
        </div>
        <MonthlyChart habitLogs={logs} />
        <div className="consistency-bar-wrap" style={{ marginTop: '0.75rem' }}>
          <div className="consistency-bar" style={{ width: `${monthly.consistencyPct}%` }} />
        </div>
        <p className="monthly-note">{monthly.habitDays} active days out of {monthly.daysElapsed} this month</p>
      </div>

      {/* Tag filter row */}
      {usedTags.length > 0 && (
        <div className="tag-filter-row">
          <span className="tag-filter-label">Filter by tag:</span>
          <button
            className={`tag-chip tag-chip--filter ${tagFilter === '' ? 'tag-chip--on' : ''}`}
            onClick={() => setTagFilter('')}
          >
            All
          </button>
          {usedTags.map(tag => (
            <button
              key={tag}
              className={`tag-chip tag-chip--filter ${tagFilter === tag ? 'tag-chip--on' : ''}`}
              onClick={() => setTagFilter(prev => prev === tag ? '' : tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Habit cards */}
      {loading && (
        <div className="habit-list">
          {[1, 2].map(i => (
            <div key={i} className="habit-card skeleton-card">
              <div className="skeleton skeleton-line skeleton-line--title" />
              <div className="skeleton skeleton-line skeleton-line--short" />
            </div>
          ))}
        </div>
      )}
      {error && <p className="inline-error">{error}</p>}
      {!loading && !error && habits.length === 0 && (
        <div className="card empty-card">
          <div style={{ fontSize: '2.5rem' }}>🌱</div>
          <p>No habits yet. Start tracking one!</p>
          <button className="btn btn-primary btn-teal" onClick={() => setShowPanel(true)}>Add your first habit</button>
        </div>
      )}
      <div className="habit-list">
        {filteredHabits.map(habit => (
          <HabitCard
            key={habit.id}
            habit={habit}
            logs={logs}
            onLog={handleLog}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  );
}

export default HabitsPage;
