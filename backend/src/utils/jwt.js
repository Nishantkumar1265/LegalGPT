require('dotenv').config(); // Load environment variables
const jwt = require('jsonwebtoken');

// Check if the secret exists
if (!process.env.JWT_SECRET) {
  throw new Error("❌ JWT_SECRET is not defined in your .env file.");
}

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '7d' // valid for 7 days
  });
};

// Verify JWT token
const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

module.exports = {
  generateToken,
  verifyToken
};
