import React, { useState } from 'react';

function AddHabitForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    setError('');

    try {
      await onAdd(title.trim());
      setTitle('');
    } catch (err) {
      setError('Failed to add habit. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="feature-form">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Enter a new habit..."
        disabled={submitting}
      />
      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Adding...' : 'Add Habit'}
      </button>
      {error && <p className="error-message">{error}</p>}
    </form>
  );
}

export default AddHabitForm;
