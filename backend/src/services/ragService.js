const axios = require('axios');

const getAnswer = async (query) => {
  try {
    const response = await axios.post('http://localhost:8000/query', {
      query,
    });

    return {
      answer: response.data.answer,
      sources: response.data.sources || [],
    };
  } catch (error) {
    console.error('RAG Service Error:', error.message);
    return {
      answer: '⚠️ Failed to fetch answer from RAG engine.',
      sources: [],
    };
  }
};

module.exports = {
  getAnswer,
};
