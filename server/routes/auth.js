/**
 * routes/auth.js — Authentication Routes
 * ========================================
 * POST /api/auth/register  → Create new account
 * POST /api/auth/login     → Login and receive JWT token
 * GET  /api/auth/me        → Get current user info (protected)
 */

const express = require('express');
const router  = express.Router();
const jwt     = require('jsonwebtoken');
const User    = require('../models/User');
const { protect } = require('../middleware/auth');

// ── Helper: generate a signed JWT token ──────────────────
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// ─────────────────────────────────────────────────────────
// POST /api/auth/register
// Body: { username, email, password }
// ─────────────────────────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validate required fields
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if username or email already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      const field = existingUser.email === email ? 'Email' : 'Username';
      return res.status(409).json({ error: `${field} is already taken` });
    }

    // Create the user (password gets hashed automatically by the model's pre-save hook)
    const user = await User.create({ username, email, password });

    // Return token so user is logged in immediately after registering
    const token = generateToken(user._id);

    res.status(201).json({
      message:  `Welcome, ${user.username}! Account created successfully.`,
      token,
      user: {
        id:       user._id,
        username: user.username,
        email:    user.email,
      },
    });
  } catch (error) {
    // Handle Mongoose validation errors nicely
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ error: messages[0] });
    }
    console.error('Register error:', error);
    res.status(500).json({ error: 'Server error. Please try again.' });
  }
});

// ─────────────────────────────────────────────────────────
// POST /api/auth/login
// Body: { email, password }
// ─────────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user by email
    const user = await User.findOne({ email });

    // Vague error on purpose — prevents telling attackers which field is wrong
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user._id);

    res.json({
      message:  `Welcome back, ${user.username}!`,
      token,
      user: {
        id:       user._id,
        username: user.username,
        email:    user.email,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error. Please try again.' });
  }
});

// ─────────────────────────────────────────────────────────
// GET /api/auth/me  (protected)
// Returns the logged-in user's profile
// ─────────────────────────────────────────────────────────
router.get('/me', protect, async (req, res) => {
  res.json({
    user: {
      id:       req.user._id,
      username: req.user.username,
      email:    req.user.email,
    },
  });
});

module.exports = router;
