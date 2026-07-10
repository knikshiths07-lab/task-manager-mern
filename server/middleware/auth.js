/**
 * middleware/auth.js — JWT Authentication Middleware
 * ====================================================
 * Protects routes that require a logged-in user.
 * 
 * How it works:
 * 1. Client sends "Authorization: Bearer <token>" header
 * 2. This middleware verifies the token
 * 3. If valid → attaches user info to req.user and calls next()
 * 4. If invalid → sends 401 Unauthorized response
 */

const jwt  = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  // Check if Authorization header exists and starts with "Bearer"
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Extract the token part: "Bearer eyJhbGci..." → "eyJhbGci..."
      token = req.headers.authorization.split(' ')[1];

      // Verify token using our secret key
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find the user from the token's payload (exclude password from result)
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ error: 'User not found' });
      }

      // Token is valid — continue to the actual route handler
      next();
    } catch (error) {
      // Token was tampered with or expired
      return res.status(401).json({ error: 'Not authorized, invalid token' });
    }
  }

  if (!token) {
    return res.status(401).json({ error: 'Not authorized, no token provided' });
  }
};

module.exports = { protect };
