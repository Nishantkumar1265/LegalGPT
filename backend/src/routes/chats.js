const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const chatController = require('../controllers/chatController');

// ✅ Create and rename chat sessions
router.post('/session', authMiddleware, chatController.createNewSession);
router.put('/session/:sessionId', authMiddleware, chatController.renameSessionTitle);

// ✅ Send message (store + RAG)
router.post('/send', authMiddleware, chatController.sendMessage);

// ✅ Get all sessions for sidebar
router.get('/sessions', authMiddleware, chatController.getSessionList);

// ✅ Get all messages from a specific session
router.get('/session/:sessionId', authMiddleware, chatController.getSessionMessages);

// ✅ Get full chat history for user (used in profile/history page)
router.get('/history', authMiddleware, chatController.getHistory);

// ✅ Fetch all chats for a user (admin/dev only)
router.get('/user/:userId', chatController.getChats);

// ✅ Delete a single message (or allow delete by sessionId)
router.delete('/:chatId', authMiddleware, chatController.deleteChat);

// ✅ Delete an entire session
router.delete('/session/:sessionId', authMiddleware, chatController.deleteSession);


module.exports = router;
