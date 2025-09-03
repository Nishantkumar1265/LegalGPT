const db = require('../config/db');

// ✅ Create the chats table with session_id and optional session_title
const createChatsTable = async () => {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS chats (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        session_id VARCHAR(255),
        message TEXT NOT NULL,
        response TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);
    console.log('✅ chats table ensured.');
  } catch (err) {
    console.error('❌ Failed to create chats table:', err);
  }
};

createChatsTable();


// ✅ Create the chats table with session_id and optional session_title
const createChatSessions = async () => {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS chat_sessions (
        id VARCHAR(255) PRIMARY KEY,
        user_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

    `);
    console.log('✅ chatsSESSION table ensured.');
  } catch (err) {
    console.error('❌ Failed to create chatsSESSION table:', err);
  }
};

createChatSessions();



// ✅ Save a chat message
const saveChat = async (userId, sessionId, message, response) => {
  try {
    const [result] = await db.query(
      'INSERT INTO chats (user_id, session_id, message, response) VALUES (?, ?, ?, ?)',
      [userId, sessionId, message, response]
    );
    return result.insertId;
  } catch (err) {
    console.error('❌ Failed to save chat:', err);
    throw err;
  }
};

// ✅ Get all chats by user
const getChatsByUser = async (userId) => {
  try {
    const [rows] = await db.query(
      'SELECT id, session_id, message, response, created_at FROM chats WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    return rows;
  } catch (err) {
    console.error('❌ Failed to retrieve chats:', err);
    throw err;
  }
};

// ✅ Get all messages for a session (for chat context chaining)
const getChatsBySession = async (userId, sessionId) => {
  try {
    const [rows] = await db.query(
      'SELECT message AS user_message, response AS ai_response, created_at FROM chats WHERE user_id = ? AND session_id = ? ORDER BY created_at ASC',
      [userId, sessionId]
    );
    return rows;
  } catch (err) {
    console.error('❌ Failed to retrieve session chats:', err);
    throw err;
  }
};

// ✅ Get all session IDs with timestamps
const getSessionsByUser = async (userId) => {
  try {
    const [rows] = await db.query(
      'SELECT id AS session_id, title, created_at FROM chat_sessions WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    return rows;
  } catch (err) {
    console.error('❌ Failed to retrieve sessions:', err);
    throw err;
  }
};


// ✅ Optional: Delete all chats from a session
const deleteSession = async (sessionId) => {
  try {
    await db.query(
      'DELETE FROM chats WHERE session_id = ?',
      [sessionId]
    );
  } catch (err) {
    console.error('❌ Failed to delete session:', err);
    throw err;
  }
};

// ✅ Optional: Get latest message in each session for titles
const getSessionTitlesByUser = async (userId) => {
  try {
    const [rows] = await db.query(
      `SELECT session_id, MIN(created_at) AS started_at,
              (SELECT message FROM chats c2 WHERE c2.session_id = c1.session_id AND c2.user_id = c1.user_id ORDER BY created_at ASC LIMIT 1) AS title
       FROM chats c1
       WHERE user_id = ?
       GROUP BY session_id
       ORDER BY started_at DESC`,
      [userId]
    );
    return rows;
  } catch (err) {
    console.error('❌ Failed to retrieve session titles:', err);
    throw err;
  }
};

// ✅ Get chat by ID
const getChatById = async (id) => {
  try {
    const [rows] = await db.query('SELECT * FROM chats WHERE id = ?', [id]);
    return rows[0];
  } catch (err) {
    console.error('❌ Failed to retrieve chat by ID:', err);
    throw err;
  }
};

// ✅ Delete a chat message
const deleteChat = async (chatId) => {
  try {
    await db.query('DELETE FROM chats WHERE id = ?', [chatId]);
  } catch (err) {
    console.error('❌ Failed to delete chat:', err);
    throw err;
  }
};

const { v4: uuidv4 } = require('uuid');

const createSession = async (userId, title) => {
  const sessionId = uuidv4(); // or nanoid()
  try {
    await db.query(
      'INSERT INTO chat_sessions (id, user_id, title) VALUES (?, ?, ?)',
      [sessionId, userId, title]
    );
    return sessionId;
  } catch (err) {
    console.error('❌ Failed to create session:', err);
    throw err;
  }
};

const renameSession = async (userId, sessionId, title) => {
  try {
    await db.query(
      'UPDATE chat_sessions SET title = ? WHERE id = ? AND user_id = ?',
      [title, sessionId, userId]
    );
  } catch (err) {
    console.error('❌ Failed to rename session:', err);
    throw err;
  }
};



module.exports = {
  saveChat,
  getChatsByUser,
  getChatsBySession,
  getSessionsByUser,
  getSessionTitlesByUser, // Optional
  deleteSession,          // Optional
  getChatById,
  deleteChat,
  createSession,
  renameSession
};
