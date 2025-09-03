const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const app = express();

// Load env vars
dotenv.config();

// ✅ Enable CORS BEFORE any routes
app.use(cors({
  origin: ['http://localhost:5173'],
  credentials: true
}));

// ✅ JSON body parser
app.use(express.json());

// ✅ Routes
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/chats', require('./src/routes/chats'));
app.use('/api/messages', require('./src/routes/messages')); // optional: plural for consistency
app.use('/api/users', require('./src/routes/user'));

// ✅ Health check (optional)
app.get('/', (req, res) => {
  res.send('🚀 Backend API is running');
});

// ✅ Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
});
