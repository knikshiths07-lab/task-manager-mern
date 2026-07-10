/**
 * models/User.js — User Schema
 * ==============================
 * Defines the structure of a user document in MongoDB.
 * Passwords are hashed with bcrypt before saving.
 */

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    username: {
      type:      String,
      required:  [true, 'Username is required'],
      unique:    true,
      trim:      true,
      minlength: [3,  'Username must be at least 3 characters'],
      maxlength: [30, 'Username must be under 30 characters'],
    },
    email: {
      type:     String,
      required: [true, 'Email is required'],
      unique:   true,
      trim:     true,
      lowercase: true,
      match:    [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type:      String,
      required:  [true, 'Password is required'],
      minlength: [6,  'Password must be at least 6 characters'],
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);

// ── Hash password BEFORE saving to DB ────────────────────
// This hook runs automatically before every .save() call
userSchema.pre('save', async function (next) {
  // Only hash if the password field was changed (or is new)
  if (!this.isModified('password')) return next();

  const salt = await bcrypt.genSalt(10); // 10 rounds is safe & fast
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Instance method: compare login password with hash ─────
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
