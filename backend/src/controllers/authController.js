const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken'); // Used to decode token in logout
const jwtUtil = require('../utils/jwt');
const userModel = require('../models/userModel');
const authModel = require('../models/authModel'); // For token blacklist

// Register Controller
const register = async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const existing = await userModel.getUserByEmail(email);
    if (existing) return res.status(400).json({ message: 'Email already in use' });

    const hash = await bcrypt.hash(password, 10);
    const userId = await userModel.createUser(username, email, hash);
    const token = jwtUtil.generateToken(userId);

    res.status(201).json({ token, userId });
  } catch (err) {
    console.error("🔴 Registration Error:", err.message || err);
    res.status(500).json({ error: 'Registration failed' });
  }
};

// Login Controller
const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await userModel.getUserByEmail(email);
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwtUtil.generateToken(user.id);
    res.json({ token, userId: user.id });
  } catch (err) {
    console.error("🔴 Login Error:", err.message || err);
    res.status(500).json({ error: 'Login failed' });
  }
};

// Logout Controller
const logout = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'No token provided' });

    const token = authHeader.split(' ')[1];
    const decoded = jwt.decode(token);

    if (!decoded || !decoded.exp) {
      return res.status(400).json({ error: 'Invalid token' });
    }

    const expiresAt = new Date(decoded.exp * 1000); // convert UNIX to JS Date
    await authModel.blacklistToken(token, expiresAt);

    res.status(200).json({ message: 'Logged out successfully' });
  } catch (err) {
    console.error("🔴 Logout Error:", err.message || err);
    res.status(500).json({ error: 'Logout failed' });
  }
};

// Middleware to verify and protect routes
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'No token provided' });

    const token = authHeader.split(' ')[1];

    // Check blacklist
    const isBlacklisted = await authModel.isTokenBlacklisted(token);
    if (isBlacklisted) return res.status(401).json({ error: 'Token is blacklisted' });

    // Verify token
    const decoded = jwtUtil.verifyToken(token);
    req.userId = decoded.id;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

module.exports = {
  register,
  login,
  logout,
  verifyToken
};
