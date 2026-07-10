/**
 * models/Task.js — Task Schema
 * ==============================
 * Defines the structure of a task document in MongoDB.
 * Each task belongs to one user (referenced by ObjectId).
 */

const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type:      String,
      required:  [true, 'Task title is required'],
      trim:      true,
      maxlength: [200, 'Title must be under 200 characters'],
    },
    description: {
      type:    String,
      trim:    true,
      default: '',
      maxlength: [500, 'Description must be under 500 characters'],
    },
    completed: {
      type:    Boolean,
      default: false,
    },
    priority: {
      type:    String,
      enum:    {
        values:  ['low', 'medium', 'high'],
        message: 'Priority must be low, medium, or high',
      },
      default: 'medium',
    },
    // Reference to the User who created this task
    user: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
  },
  {
    timestamps: true, // auto-adds createdAt and updatedAt
  }
);

module.exports = mongoose.model('Task', taskSchema);
