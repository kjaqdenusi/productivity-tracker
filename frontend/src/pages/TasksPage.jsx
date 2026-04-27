import React, { useState, useEffect } from 'react';
import { getTasks, createTask, updateTask, deleteTask } from '../api/api';
import { parseMeta, serializeMeta, relativeDate, todayStr } from '../utils/helpers';

// ── Helpers ───────────────────────────────────────────────────────────────────

function downloadCSV(content, filename) {
  const blob = new Blob([content], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function formatTime(t) {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${ampm}`;
}

function formatDueDate(dateStr, timeStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr + 'T12:00:00');
  const label = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  return timeStr ? `${label} at ${formatTime(timeStr)}` : label;
}

function getNextDueDate(dateStr, recurring) {
  const d = dateStr ? new Date(dateStr + 'T12:00:00') : new Date();
  if (recurring === 'daily')   d.setDate(d.getDate() + 1);
  if (recurring === 'weekly')  d.setDate(d.getDate() + 7);
  if (recurring === 'monthly') d.setMonth(d.getMonth() + 1);
  return d.toISOString().slice(0, 10);
}

function buildCalendarUrl(title, note, dueDate, dueTime) {
  const base = `https://calendar.google.com/calendar/r/eventedit?text=${encodeURIComponent(title)}&details=${encodeURIComponent(note || '')}`;
  if (!dueDate) return base;
  if (dueTime) {
    const [h, m] = dueTime.split(':');
    const start = dueDate.replace(/-/g, '') + `T${h}${m}00`;
    const endH  = String((parseInt(h) + 1) % 24).padStart(2, '0');
    const end   = dueDate.replace(/-/g, '') + `T${endH}${m}00`;
    return `${base}&dates=${start}/${end}`;
  }
  const day = dueDate.replace(/-/g, '');
  return `${base}&dates=${day}/${day}`;
}

function sortTasks(tasks) {
  const today = todayStr();
  return [...tasks].sort((a, b) => {
    const ma = parseMeta(a.description);
    const mb = parseMeta(b.description);
    const da = ma.due_date || '';
    const db = mb.due_date || '';
    const aOver = da && da < today && !ma.completed;
    const bOver = db && db < today && !mb.completed;
    if (aOver && !bOver) return -1;
    if (!aOver && bOver) return  1;
    if (da && db) return da.localeCompare(db);
    if (da) return -1;
    if (db) return  1;
    return new Date(b.created_at) - new Date(a.created_at);
  });
}

// ── Tags ──────────────────────────────────────────────────────────────────────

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

// ── Add task panel ─────────────────────────────────────────────────────────────

function AddTaskPanel({ onAdd, onClose }) {
  const [title,     setTitle]     = useState('');
  const [type,      setType]      = useState('task');
  const [note,      setNote]      = useState('');
  const [tags,      setTags]      = useState([]);
  const [dueDate,   setDueDate]   = useState('');
  const [dueTime,   setDueTime]   = useState('');
  const [recurring, setRecurring] = useState('none');
  const [saving,    setSaving]    = useState(false);
  const [error,     setError]     = useState('');

  const toggleTag = (tag) =>
    setTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setError('');
    try {
      const meta = { type, note: note.trim(), completed: false, tags, due_date: dueDate || null, due_time: dueTime || null, recurring };
      await onAdd(title.trim(), serializeMeta(meta));
      onClose();
    } catch {
      setError('Failed to add task.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h3>New Task</h3>
        <button className="icon-btn" onClick={onClose}>✕</button>
      </div>
      <form onSubmit={handleSubmit} className="panel-form">

        <label className="form-label">What kind of task is this?</label>
        <div className="type-options">
          <label className={`type-option ${type === 'task' ? 'selected' : ''}`}>
            <input type="radio" name="type" value="task" checked={type === 'task'} onChange={() => setType('task')} />
            <span>Something to complete</span>
          </label>
          <label className={`type-option ${type === 'break' ? 'selected' : ''}`}>
            <input type="radio" name="type" value="break" checked={type === 'break'} onChange={() => setType('break')} />
            <span>Break a bad habit</span>
          </label>
        </div>

        <label className="form-label">
          {type === 'task' ? 'What do you need to do?' : 'What habit do you want to break?'}
        </label>
        <input
          className="form-input"
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder={type === 'task' ? 'e.g. Finish project report' : 'e.g. Stop scrolling before bed'}
          autoFocus
        />

        {/* Due date + time */}
        <div className="form-row-2">
          <div>
            <label className="form-label">Due date (optional)</label>
            <input
              className="form-input"
              type="date"
              value={dueDate}
              min={todayStr()}
              onChange={e => setDueDate(e.target.value)}
            />
          </div>
          <div>
            <label className="form-label">Due time (optional)</label>
            <input
              className="form-input"
              type="time"
              value={dueTime}
              onChange={e => setDueTime(e.target.value)}
              disabled={!dueDate}
            />
          </div>
        </div>

        {/* Recurring */}
        <div>
          <label className="form-label">Repeat</label>
          <select
            className="form-input"
            value={recurring}
            onChange={e => setRecurring(e.target.value)}
          >
            <option value="none">Does not repeat</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>

        <label className="form-label">Category tags</label>
        <TagChips selected={tags} onToggle={toggleTag} />

        <label className="form-label">Notes (optional)</label>
        <textarea
          className="form-input form-textarea"
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="Any extra details…"
          rows={2}
        />

        {error && <p className="inline-error">{error}</p>}
        <div className="panel-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Add Task'}
          </button>
        </div>
      </form>
    </div>
  );
}

// ── Task row ──────────────────────────────────────────────────────────────────

function TaskRow({ task, onComplete, onDelete }) {
  const meta     = parseMeta(task.description);
  const today    = todayStr();
  const isOverdue = meta.due_date && meta.due_date < today && !meta.completed;
  const isDueToday = meta.due_date === today && !meta.completed;
  const dueDateLabel = formatDueDate(meta.due_date, meta.due_time);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try { await onDelete(task.id); } finally { setDeleting(false); }
  };

  const RECURRING_LABELS = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' };

  return (
    <div className={`task-row ${meta.completed ? 'task-row--done' : ''} ${isOverdue ? 'task-row--overdue' : ''}`}>
      <button
        className={`check-btn ${meta.completed ? 'check-btn--done' : ''}`}
        onClick={() => onComplete(task)}
        title={meta.completed ? 'Mark incomplete' : meta.recurring && meta.recurring !== 'none' ? 'Mark done & advance to next due date' : 'Mark complete'}
      >
        {meta.completed ? '✓' : ''}
      </button>

      <div className="task-body">
        <span className={`task-title-text ${meta.completed ? 'strikethrough' : ''}`}>
          {task.title}
        </span>
        <div className="task-meta">
          <span className={`badge ${meta.type === 'break' ? 'badge--orange' : 'badge--indigo'}`}>
            {meta.type === 'break' ? 'Breaking habit' : 'Task'}
          </span>

          {meta.recurring && meta.recurring !== 'none' && (
            <span className="badge badge--teal">↻ {RECURRING_LABELS[meta.recurring]}</span>
          )}

          {meta.tags && meta.tags.map(tag => (
            <span key={tag} className="tag-badge">{tag}</span>
          ))}

          {dueDateLabel && (
            <span className={`due-date-badge ${isOverdue ? 'due-date-badge--overdue' : isDueToday ? 'due-date-badge--today' : ''}`}>
              {isOverdue ? '⚠ Overdue · ' : isDueToday ? '📌 Due today · ' : '🗓 '}{dueDateLabel}
            </span>
          )}

          {!meta.due_date && (
            <span className="meta-date">Added {relativeDate(task.created_at)}</span>
          )}

          {meta.last_completed && meta.recurring !== 'none' && (
            <span className="meta-date">Last done {relativeDate(meta.last_completed)}</span>
          )}

          {meta.note && <span className="meta-note">{meta.note}</span>}
        </div>
      </div>

      <a
        href={buildCalendarUrl(task.title, meta.note, meta.due_date, meta.due_time)}
        target="_blank"
        rel="noopener noreferrer"
        className="icon-btn"
        title="Add to Google Calendar"
      >
        📅
      </a>
      <button className="icon-btn danger-btn" onClick={handleDelete} disabled={deleting} title="Delete">
        Delete
      </button>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

function TasksPage() {
  const [tasks,     setTasks]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');
  const [filter,    setFilter]    = useState('active');
  const [tagFilter, setTagFilter] = useState('');
  const [showPanel, setShowPanel] = useState(false);

  useEffect(() => {
    getTasks()
      .then(setTasks)
      .catch(() => setError('Failed to load tasks.'))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (title, desc) => {
    const created = await createTask(title, desc);
    setTasks(prev => [created, ...prev]);
  };

  const handleComplete = async (task) => {
    const meta = parseMeta(task.description);

    // Recurring: advance due date instead of permanently marking done
    if (meta.recurring && meta.recurring !== 'none' && !meta.completed) {
      const nextDate = getNextDueDate(meta.due_date, meta.recurring);
      const updated  = { ...meta, due_date: nextDate, last_completed: todayStr() };
      await updateTask(task.id, task.title, serializeMeta(updated));
      setTasks(prev => prev.map(t =>
        t.id === task.id ? { ...t, description: serializeMeta(updated) } : t
      ));
    } else {
      const updated = { ...meta, completed: !meta.completed };
      await updateTask(task.id, task.title, serializeMeta(updated));
      setTasks(prev => prev.map(t =>
        t.id === task.id ? { ...t, description: serializeMeta(updated) } : t
      ));
    }
  };

  const handleDelete = async (id) => {
    await deleteTask(id);
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const completedCount = tasks.filter(t => parseMeta(t.description).completed).length;
  const overdueCount   = tasks.filter(t => {
    const m = parseMeta(t.description);
    return m.due_date && m.due_date < todayStr() && !m.completed;
  }).length;

  const usedTags = [...new Set(tasks.flatMap(t => parseMeta(t.description).tags || []))];

  const filtered = sortTasks(tasks).filter(t => {
    const meta = parseMeta(t.description);
    if (filter === 'active'    && meta.completed)  return false;
    if (filter === 'completed' && !meta.completed) return false;
    if (filter === 'overdue') {
      if (meta.completed) return false;
      if (!meta.due_date || meta.due_date >= todayStr()) return false;
    }
    if (tagFilter && !(meta.tags || []).includes(tagFilter)) return false;
    return true;
  });

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Tasks</h1>
          <p className="page-subtitle">
            {tasks.length - completedCount} active · {completedCount} completed
            {overdueCount > 0 && <span className="overdue-hint"> · {overdueCount} overdue</span>}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            className="btn btn-ghost"
            onClick={() => {
              const rows = tasks.map(t => {
                const m = parseMeta(t.description);
                return [
                  `"${t.title.replace(/"/g, '""')}"`,
                  m.type === 'break' ? 'Breaking Habit' : 'Task',
                  `"${(m.tags || []).join(', ')}"`,
                  m.completed ? 'Yes' : 'No',
                  m.due_date || '',
                  m.due_time || '',
                  m.recurring || 'none',
                  new Date(t.created_at).toLocaleDateString(),
                ].join(',');
              });
              downloadCSV(['Title,Type,Tags,Completed,Due Date,Due Time,Recurring,Created', ...rows].join('\n'), 'tasks.csv');
            }}
          >
            ⬇ Export CSV
          </button>
          <button className="btn btn-primary" onClick={() => setShowPanel(true)}>+ Add Task</button>
        </div>
      </div>

      {showPanel && (
        <AddTaskPanel onAdd={handleAdd} onClose={() => setShowPanel(false)} />
      )}

      {/* Filter tabs */}
      <div className="filter-tabs">
        {[
          { key: 'all',       label: 'All',      count: tasks.length },
          { key: 'active',    label: 'Active',   count: tasks.length - completedCount },
          { key: 'completed', label: 'Completed',count: completedCount },
          { key: 'overdue',   label: 'Overdue',  count: overdueCount },
        ].map(f => (
          <button
            key={f.key}
            className={`filter-tab ${filter === f.key ? 'active' : ''} ${f.key === 'overdue' && overdueCount > 0 ? 'filter-tab--danger' : ''}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
            <span className="tab-count">{f.count}</span>
          </button>
        ))}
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

      {/* Task list */}
      <div className="card no-pad">
        {loading && (
          <>
            {[1, 2, 3].map(i => (
              <div key={i} className="skeleton-row">
                <div className="skeleton skeleton-circle" />
                <div className="skeleton-body">
                  <div className="skeleton skeleton-line" />
                  <div className="skeleton skeleton-line skeleton-line--short" />
                </div>
              </div>
            ))}
          </>
        )}
        {error && <p className="inline-error" style={{ padding: '1rem' }}>{error}</p>}
        {!loading && !error && tasks.length === 0 && (
          <div className="list-empty">
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📋</div>
            <div>No tasks yet.</div>
            <div style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>
              Click <strong>+ Add Task</strong> to get started!
            </div>
          </div>
        )}
        {!loading && !error && tasks.length > 0 && filtered.length === 0 && (
          <p className="list-empty">
            {filter === 'completed' ? 'No completed tasks yet.'
             : filter === 'overdue' ? 'No overdue tasks!'
             : 'No tasks match this filter.'}
          </p>
        )}
        {filtered.map(task => (
          <TaskRow
            key={task.id}
            task={task}
            onComplete={handleComplete}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  );
}

export default TasksPage;
