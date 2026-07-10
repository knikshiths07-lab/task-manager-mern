/**
 * routes/tasks.js — Task CRUD Routes (all protected)
 * ====================================================
 * GET    /api/tasks          → Get all tasks for logged-in user
 * POST   /api/tasks          → Create a new task
 * PUT    /api/tasks/:id      → Update a task
 * DELETE /api/tasks/:id      → Delete a task
 * PATCH  /api/tasks/:id/toggle → Toggle completed status
 */

const express  = require('express');
const router   = express.Router();
const Task     = require('../models/Task');
const { protect } = require('../middleware/auth');

// All task routes require authentication
router.use(protect);

// ─────────────────────────────────────────────────────────
// GET /api/tasks
// Returns all tasks belonging to the current user
// Optional query: ?completed=true|false  or  ?priority=low|medium|high
// ─────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    // Build a filter object — always filter by the logged-in user
    const filter = { user: req.user._id };

    // Allow filtering by completion status
    if (req.query.completed !== undefined) {
      filter.completed = req.query.completed === 'true';
    }

    // Allow filtering by priority
    if (req.query.priority) {
      filter.priority = req.query.priority;
    }

    // Fetch tasks, newest first
    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    res.json({
      tasks,
      count: tasks.length,
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// ─────────────────────────────────────────────────────────
// POST /api/tasks
// Body: { title, description?, priority? }
// ─────────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { title, description, priority } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({ error: 'Task title is required' });
    }

    const task = await Task.create({
      title:       title.trim(),
      description: description?.trim() || '',
      priority:    priority || 'medium',
      user:        req.user._id, // link task to current user
    });

    res.status(201).json({
      message: 'Task created successfully',
      task,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ error: messages[0] });
    }
    console.error('Create task error:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// ─────────────────────────────────────────────────────────
// PUT /api/tasks/:id
// Body: { title?, description?, priority?, completed? }
// ─────────────────────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    // Find the task AND verify it belongs to this user
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Only update fields that were actually sent in the request
    const { title, description, priority, completed } = req.body;

    if (title    !== undefined) task.title       = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (priority !== undefined) task.priority    = priority;
    if (completed !== undefined) task.completed  = completed;

    const updatedTask = await task.save();

    res.json({
      message: 'Task updated successfully',
      task:    updatedTask,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ error: messages[0] });
    }
    console.error('Update task error:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// ─────────────────────────────────────────────────────────
// DELETE /api/tasks/:id
// ─────────────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id:  req.params.id,
      user: req.user._id, // ensures users can only delete their own tasks
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ message: `Task "${task.title}" deleted successfully` });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

// ─────────────────────────────────────────────────────────
// PATCH /api/tasks/:id/toggle
// Flips the completed boolean
// ─────────────────────────────────────────────────────────
router.patch('/:id/toggle', async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    task.completed = !task.completed;
    await task.save();

    res.json({
      message: `Task marked as ${task.completed ? 'completed' : 'pending'}`,
      task,
    });
  } catch (error) {
    console.error('Toggle task error:', error);
    res.status(500).json({ error: 'Failed to toggle task' });
  }
});

module.exports = router;
