const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const authMiddleware = require('../middleware/authMiddleware');

// Routes
router.post('/send', authMiddleware, messageController.handleMessage);
router.get('/history', authMiddleware, messageController.getMessageHistory);

module.exports = router;
