/**
 * config/db.js — MongoDB Connection
 * ===================================
 * Connects Mongoose to MongoDB Atlas or local MongoDB.
 * The MONGO_URI comes from your .env file.
 */

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    // Exit process if DB connection fails — app can't work without it
    process.exit(1);
  }
};

module.exports = connectDB;
