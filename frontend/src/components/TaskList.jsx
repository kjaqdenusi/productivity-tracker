import React from 'react';
import TaskItem from './TaskItem';

function TaskList({ tasks, loading, error }) {
  if (loading) {
    return <p className="loading-text">Loading tasks...</p>;
  }

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  if (tasks.length === 0) {
    return <p className="empty-text">No tasks yet. Add one below!</p>;
  }

  return (
    <ul className="feature-list">
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} />
      ))}
    </ul>
  );
}

export default TaskList;
