const chatModel = require('../models/chatModel');
const axios = require('axios');
const { createSession, renameSession } = require('../models/chatModel');


const createNewSession = async (req, res) => {
  const userId = req.user.id;
  const { title } = req.body;

  if (!title) return res.status(400).json({ error: 'Missing session title' });

  try {
    const sessionId = await createSession(userId, title);
    res.status(201).json({ sessionId, title });
  } catch (err) {
    console.error('[CreateSession ERROR]', err.message || err);
    res.status(500).json({ error: 'Failed to create session' });
  }
};



const renameSessionTitle = async (req, res) => {
  const userId = req.user.id;
  const { sessionId } = req.params;
  const { title } = req.body;

  if (!title) return res.status(400).json({ error: 'Missing new title' });

  try {
    await renameSession(userId, sessionId, title);
    res.status(200).json({ message: 'Session renamed' });
  } catch (err) {
    console.error('[RenameSession ERROR]', err.message || err);
    res.status(500).json({ error: 'Failed to rename session' });
  }
};




// POST /api/chat/send - Send user query to RAG and store chat with context
const sendMessage = async (req, res) => {
  const userId = req.user.id;
  const { message, sessionId } = req.body;

  if (!userId || !message || !sessionId) {
    return res.status(400).json({ error: 'Missing userId, message, or sessionId' });
  }

  try {
    const history = await chatModel.getChatsBySession(userId, sessionId);

    const formattedContext = history.flatMap(chat => ([
      { role: 'user', content: chat.user_message },
      { role: 'assistant', content: chat.ai_response }
    ]));

    const ragRes = await axios.post('http://127.0.0.1:8000/query', {
      query: message,
      context: formattedContext
    });

    const { answer, sources } = ragRes.data;

    await chatModel.saveChat(userId, sessionId, message, answer);

    res.status(200).json({
      message,
      response: answer,
      sources
    });
  } catch (error) {
    console.error('[RAG ERROR]', error.message || error);
    res.status(500).json({ error: 'Chat processing failed' });
  }
};

// GET /api/chat/user/:userId - Get all chats for a user (unscoped, not safe for prod)
const getChats = async (req, res) => {
  const userId = req.params.userId;

  if (!userId) return res.status(400).json({ error: 'Missing userId' });

  try {
    const chats = await chatModel.getChatsByUser(userId);
    res.status(200).json(chats);
  } catch (err) {
    console.error('[GetChats ERROR]', err.message || err);
    res.status(500).json({ error: 'Failed to fetch chat history' });
  }
};

// GET /api/chat/history - Get authenticated user's full chat history
const getHistory = async (req, res) => {
  const userId = req.user.id;

  try {
    const chats = await chatModel.getChatsByUser(userId);
    res.status(200).json(chats);
  } catch (error) {
    console.error('[History ERROR]', error.message);
    res.status(500).json({ error: 'Failed to fetch chat history' });
  }
};

// ✅ NEW: GET /api/chat/sessions - Get user's session IDs (for sidebar)
const getSessionList = async (req, res) => {
  const userId = req.user.id;

  try {
    const sessions = await chatModel.getSessionsByUser(userId);
    res.status(200).json(sessions);
  } catch (err) {
    console.error('[SessionList ERROR]', err.message || err);
    res.status(500).json({ error: 'Failed to fetch session list' });
  }
};

// // ✅ NEW: GET /api/chat/session/:sessionId - Get messages in a session
// const getSessionMessages = async (req, res) => {
//   const userId = req.user.id;
//   const sessionId = req.params.sessionId;

//   try {
//     const messages = await chatModel.getChatsBySession(userId, sessionId);
//     res.status(200).json(messages);
//   } catch (err) {
//     console.error('[SessionMessages ERROR]', err.message || err);
//     res.status(500).json({ error: 'Failed to fetch session messages' });
//   }
// };

// DELETE /api/chat/:chatId - Delete one chat
const deleteChat = async (req, res) => {
  const chatId = req.params.chatId;

  if (!chatId) return res.status(400).json({ error: 'Missing chatId' });

  try {
    await chatModel.deleteChat(chatId);
    res.status(204).send();
  } catch (err) {
    console.error('[DeleteChat ERROR]', err.message || err);
    res.status(500).json({ error: 'Failed to delete chat' });
  }
};

const getSessionMessages = async (req, res) => {
  const userId = req.user.id;
  const sessionId = req.params.sessionId;

  if (!sessionId) {
    return res.status(400).json({ error: 'Missing sessionId' });
  }

  try {
    const messages = await chatModel.getChatsBySession(userId, sessionId);
    res.status(200).json(messages);
  } catch (err) {
    console.error('[SessionMessages ERROR]', err.message || err);
    res.status(500).json({ error: 'Failed to fetch session messages' });
  }
};

const deleteSession = async (req, res) => {
  const userId = req.user.id;
  const { sessionId } = req.params;

  if (!sessionId) {
    return res.status(400).json({ error: 'Missing sessionId' });
  }

  try {
    await chatModel.deleteSession(sessionId);
    res.status(200).json({ message: 'Session deleted successfully' });
  } catch (err) {
    console.error('[DeleteSession ERROR]', err.message || err);
    res.status(500).json({ error: 'Failed to delete session' });
  }
};



module.exports = {
  sendMessage,
  getChats,
  getHistory,
  deleteChat,
  getSessionList,       // ✅ For sidebar
  getSessionMessages,    // ✅ For chat window
  createNewSession,     // ✅ new
  renameSessionTitle,    // ✅ new
  deleteSession
};
