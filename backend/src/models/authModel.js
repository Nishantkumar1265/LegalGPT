const db = require('../config/db');

// Function to create the token_blacklist table if it doesn't exist
const createBlacklistTable = async () => {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS token_blacklist (
        id INT AUTO_INCREMENT PRIMARY KEY,
        token TEXT NOT NULL,
        expires_at DATETIME NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("✅ token_blacklist table ensured.");
  } catch (err) {
    console.error("❌ Error creating token_blacklist table:", err);
  }
};

// Call the table creation on module load
createBlacklistTable();

// Save blacklisted token (used on logout or invalidation)
const blacklistToken = async (token, expiresAt) => {
  try {
    await db.query(
      'INSERT INTO token_blacklist (token, expires_at) VALUES (?, ?)',
      [token, expiresAt]
    );
  } catch (err) {
    console.error("❌ Error blacklisting token:", err);
  }
};

// Check if token is blacklisted (used in middleware)
const isTokenBlacklisted = async (token) => {
  try {
    const [rows] = await db.query(
      'SELECT id FROM token_blacklist WHERE token = ? AND expires_at > NOW() LIMIT 1',
      [token]
    );
    return rows.length > 0;
  } catch (err) {
    console.error("❌ Error checking token blacklist:", err);
    return true; // Block access on failure
  }
};

module.exports = {
  blacklistToken,
  isTokenBlacklisted
};
