/**
 * components/TaskModal.js
 * ========================
 * Modal dialog for editing an existing task.
 * Pre-fills the form with the current task data.
 */

import React, { useState } from 'react';
import './TaskModal.css';

function TaskModal({ task, onSave, onClose }) {
  const [title,       setTitle]       = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [priority,    setPriority]    = useState(task.priority);
  const [completed,   setCompleted]   = useState(task.completed);
  const [error,       setError]       = useState('');
  const [saving,      setSaving]      = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    setSaving(true);
    try {
      await onSave({ title: title.trim(), description: description.trim(), priority, completed });
    } catch {
      setError('Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  // Close on backdrop click
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal-box">
        {/* Header */}
        <div className="modal-header">
          <h3>✏️ Edit Task</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="modal-body">
          {error && <div className="error-msg">{error}</div>}

          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Task title"
              maxLength={200}
              autoFocus
            />
          </div>

          <div className="form-group">
            <label>Description (optional)</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Any extra details..."
              rows={3}
              maxLength={500}
            />
          </div>

          <div className="modal-row">
            <div className="form-group" style={{ flex: 1 }}>
              <label>Priority</label>
              <select value={priority} onChange={e => setPriority(e.target.value)}>
                <option value="low">🟢 Low</option>
                <option value="medium">🟡 Medium</option>
                <option value="high">🔴 High</option>
              </select>
            </div>

            <div className="form-group">
              <label>Status</label>
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={completed}
                  onChange={e => setCompleted(e.target.checked)}
                />
                <span className="toggle-text">
                  {completed ? '✅ Completed' : '⏳ Pending'}
                </span>
              </label>
            </div>
          </div>

          {/* Footer buttons */}
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TaskModal;
