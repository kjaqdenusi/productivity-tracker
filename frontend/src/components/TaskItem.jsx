import React from 'react';

function TaskItem({ task }) {
  return (
    <li className="task-item">
      <span className="task-title">{task.title}</span>
      {/* Streak / status badges can be added here in future weeks */}
    </li>
  );
}

export default TaskItem;
