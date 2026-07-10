/**
 * index.js — Task Manager API Entry Point
 * ========================================
 * Starts the Express server and connects to MongoDB.
 * Run with: npm run dev
 */

const express = require('express');
const cors    = require('cors');
const dotenv  = require('dotenv');
const connectDB = require('./config/db');

// ── Load environment variables from .env ──────────────────
dotenv.config();

// ── Connect to MongoDB ────────────────────────────────────
connectDB();

// ── Create Express App ────────────────────────────────────
const app = express();

// ── Middleware ────────────────────────────────────────────
// Allow requests from the React frontend (port 3000)
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
}));

// Parse incoming JSON request bodies
app.use(express.json());

// ── API Routes ────────────────────────────────────────────
app.use('/api/auth',  require('./routes/auth'));
app.use('/api/tasks', require('./routes/tasks'));

// ── Health Check ──────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ message: '✅ Task Manager API is running!' });
});

// ── 404 Handler ───────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.originalUrl} not found` });
});

// ── Start Server ──────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
