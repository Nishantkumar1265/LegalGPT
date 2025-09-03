const chatModel = require('../models/chatModel');
const ragService = require('../services/ragService'); // Integrates your FAISS & metadata RAG logic

// Controller to handle user messages
const handleMessage = async (req, res) => {
  const userId = req.user.id;
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    // Generate response using RAG logic
    const response = await ragService.getAnswer(message);

    // Save message and response to database
    const chatId = await chatModel.saveChat(userId, message, response);

    res.status(200).json({
      chatId,
      message,
      response
    });
  } catch (err) {
    console.error('❌ Message handling failed:', err);
    res.status(500).json({ error: 'Failed to process message' });
  }
};

// Optional: Retrieve chat history
const getMessageHistory = async (req, res) => {
  const userId = req.user.id;

  try {
    const history = await chatModel.getChatsByUser(userId);
    res.status(200).json(history);
  } catch (err) {
    console.error('❌ Failed to get history:', err);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
};

module.exports = {
  handleMessage,
  getMessageHistory
};
