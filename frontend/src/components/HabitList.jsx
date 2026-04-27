import React from 'react';
import HabitItem from './HabitItem';

function HabitList({ habits, loading, error }) {
  if (loading) {
    return <p className="loading-text">Loading habits...</p>;
  }

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  if (habits.length === 0) {
    return <p className="empty-text">No habits yet. Add one below!</p>;
  }

  return (
    <ul className="feature-list">
      {habits.map((habit) => (
        <HabitItem key={habit.id} habit={habit} />
      ))}
    </ul>
  );
}

export default HabitList;
