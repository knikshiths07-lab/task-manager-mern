/**
 * pages/Dashboard.js
 * ====================
 * Main page after login. Shows:
 * - Stats bar (total, pending, completed)
 * - Add task form
 * - Filter buttons
 * - Task list
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import Navbar    from '../components/Navbar';
import TaskCard  from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import './Dashboard.css';

function Dashboard() {
  const { user } = useAuth();

  // ── State ───────────────────────────────────────────────
  const [tasks,       setTasks]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState('');
  const [filter,      setFilter]      = useState('all');   // all | pending | completed
  const [newTitle,    setNewTitle]    = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  const [addError,    setAddError]    = useState('');
  const [adding,      setAdding]      = useState(false);
  const [editTask,    setEditTask]    = useState(null);     // task being edited (or null)

  // ── Fetch tasks from API ─────────────────────────────────
  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/tasks');
      setTasks(res.data.tasks);
    } catch (err) {
      setError('Failed to load tasks. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // ── Add task ─────────────────────────────────────────────
  const handleAddTask = async (e) => {
    e.preventDefault();
    setAddError('');

    if (!newTitle.trim()) {
      setAddError('Please enter a task title');
      return;
    }

    setAdding(true);
    try {
      const res = await api.post('/tasks', {
        title:    newTitle.trim(),
        priority: newPriority,
      });
      // Add new task to the top of the list without refetching
      setTasks(prev => [res.data.task, ...prev]);
      setNewTitle('');
      setNewPriority('medium');
    } catch (err) {
      setAddError(err.response?.data?.error || 'Failed to add task');
    } finally {
      setAdding(false);
    }
  };

  // ── Toggle complete ──────────────────────────────────────
  const handleToggle = async (taskId) => {
    try {
      const res = await api.patch(`/tasks/${taskId}/toggle`);
      setTasks(prev =>
        prev.map(t => t._id === taskId ? res.data.task : t)
      );
    } catch (err) {
      alert('Failed to update task status');
    }
  };

  // ── Delete task ──────────────────────────────────────────
  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks(prev => prev.filter(t => t._id !== taskId));
    } catch (err) {
      alert('Failed to delete task');
    }
  };

  // ── Save edits ───────────────────────────────────────────
  const handleSaveEdit = async (updatedData) => {
    try {
      const res = await api.put(`/tasks/${editTask._id}`, updatedData);
      setTasks(prev =>
        prev.map(t => t._id === editTask._id ? res.data.task : t)
      );
      setEditTask(null);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update task');
    }
  };

  // ── Filtered task list ───────────────────────────────────
  const filteredTasks = tasks.filter(task => {
    if (filter === 'completed') return task.completed;
    if (filter === 'pending')   return !task.completed;
    return true; // 'all'
  });

  // ── Stats for summary bar ────────────────────────────────
  const stats = {
    total:     tasks.length,
    completed: tasks.filter(t => t.completed).length,
    pending:   tasks.filter(t => !t.completed).length,
  };

  return (
    <div className="dashboard">
      <Navbar />

      <main className="dashboard-main">

        {/* ── Welcome + Stats ── */}
        <div className="dashboard-header">
          <h2>Welcome back, <span>{user?.username}</span>! 👋</h2>
          <p>Here's your task overview for today.</p>
        </div>

        <div className="stats-bar">
          <div className="stat-card">
            <span className="stat-number">{stats.total}</span>
            <span className="stat-label">Total Tasks</span>
          </div>
          <div className="stat-card stat-pending">
            <span className="stat-number">{stats.pending}</span>
            <span className="stat-label">Pending</span>
          </div>
          <div className="stat-card stat-done">
            <span className="stat-number">{stats.completed}</span>
            <span className="stat-label">Completed</span>
          </div>
        </div>

        {/* ── Add Task Form ── */}
        <div className="card add-task-card">
          <h3>➕ Add New Task</h3>
          {addError && <div className="error-msg">{addError}</div>}
          <form className="add-task-form" onSubmit={handleAddTask}>
            <input
              type="text"
              placeholder="What do you need to do?"
              value={newTitle}
              onChange={e => { setNewTitle(e.target.value); setAddError(''); }}
              maxLength={200}
            />
            <select
              value={newPriority}
              onChange={e => setNewPriority(e.target.value)}
            >
              <option value="low">🟢 Low</option>
              <option value="medium">🟡 Medium</option>
              <option value="high">🔴 High</option>
            </select>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={adding}
            >
              {adding ? 'Adding...' : '+ Add Task'}
            </button>
          </form>
        </div>

        {/* ── Filter Tabs ── */}
        <div className="filter-tabs">
          {['all', 'pending', 'completed'].map(f => (
            <button
              key={f}
              className={`filter-tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
              <span className="filter-badge">
                {f === 'all'       ? stats.total     :
                 f === 'pending'   ? stats.pending   :
                 stats.completed}
              </span>
            </button>
          ))}
        </div>

        {/* ── Task List ── */}
        <div className="task-list">
          {loading && (
            <div className="empty-state">
              <div className="spinner" />
              <p>Loading your tasks...</p>
            </div>
          )}

          {!loading && error && (
            <div className="error-msg">{error}</div>
          )}

          {!loading && !error && filteredTasks.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">
                {filter === 'completed' ? '🎉' : '📝'}
              </div>
              <p>
                {filter === 'completed'
                  ? 'No completed tasks yet.'
                  : filter === 'pending'
                  ? 'No pending tasks. You\'re all caught up!'
                  : 'No tasks yet. Add one above to get started!'}
              </p>
            </div>
          )}

          {!loading && filteredTasks.map(task => (
            <TaskCard
              key={task._id}
              task={task}
              onToggle={handleToggle}
              onEdit={() => setEditTask(task)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </main>

      {/* ── Edit Modal ── */}
      {editTask && (
        <TaskModal
          task={editTask}
          onSave={handleSaveEdit}
          onClose={() => setEditTask(null)}
        />
      )}
    </div>
  );
}

export default Dashboard;
