/**
 * components/TaskCard.js
 * =======================
 * Displays a single task with:
 * - Checkbox to toggle completion
 * - Priority badge (color-coded)
 * - Title + description
 * - Edit and Delete buttons
 */

import React from 'react';
import './TaskCard.css';

// Maps priority level to a CSS class and emoji
const PRIORITY_CONFIG = {
  low:    { label: 'Low',    className: 'priority-low',    icon: '🟢' },
  medium: { label: 'Medium', className: 'priority-medium', icon: '🟡' },
  high:   { label: 'High',   className: 'priority-high',   icon: '🔴' },
};

function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;

  // Format the creation date nicely
  const dateStr = new Date(task.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day:   'numeric',
  });

  return (
    <div className={`task-card ${task.completed ? 'task-completed' : ''}`}>

      {/* Checkbox to toggle completion */}
      <button
        className={`task-checkbox ${task.completed ? 'checked' : ''}`}
        onClick={() => onToggle(task._id)}
        title={task.completed ? 'Mark as pending' : 'Mark as complete'}
        aria-label="Toggle completion"
      >
        {task.completed && '✓'}
      </button>

      {/* Task content */}
      <div className="task-content">
        <div className="task-title-row">
          <h4 className="task-title">{task.title}</h4>
          <span className={`priority-badge ${priority.className}`}>
            {priority.icon} {priority.label}
          </span>
        </div>

        {task.description && (
          <p className="task-description">{task.description}</p>
        )}

        <span className="task-date">Added {dateStr}</span>
      </div>

      {/* Action buttons */}
      <div className="task-actions">
        <button
          className="btn btn-ghost btn-sm"
          onClick={onEdit}
          title="Edit task"
        >
          ✏️
        </button>
        <button
          className="btn btn-ghost btn-sm btn-delete"
          onClick={() => onDelete(task._id)}
          title="Delete task"
        >
          🗑️
        </button>
      </div>
    </div>
  );
}

export default TaskCard;
