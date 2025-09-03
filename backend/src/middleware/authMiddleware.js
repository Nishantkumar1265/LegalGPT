const jwt = require('jsonwebtoken');
const authModel = require('../models/authModel');
require('dotenv').config();

/**
 * Middleware to verify JWT and check if token is blacklisted
 */
const authMiddleware = async (req, res, next) => {
  try {
    // Check if Authorization header exists and starts with "Bearer"
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authorization token missing or malformed' });
    }

    const token = authHeader.split(' ')[1];

    // Check if token is blacklisted (e.g., logout scenario)
    const isBlacklisted = await authModel.isTokenBlacklisted(token);
    if (isBlacklisted) {
      return res.status(401).json({ message: 'Token is blacklisted or expired' });
    }

    // Verify token and decode
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Attach user payload (e.g., { id }) to request

    next(); // Continue to the next middleware or route
  } catch (err) {
    console.error('Auth Middleware Error:', err.message);
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

module.exports = authMiddleware;
