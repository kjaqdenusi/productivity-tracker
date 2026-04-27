import React from 'react';

function HabitItem({ habit }) {
  return (
    <li className="habit-item">
      <span className="habit-title">{habit.title}</span>
      {/* Streak counter will be added here in future weeks */}
    </li>
  );
}

export default HabitItem;
