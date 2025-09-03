const mysql = require('mysql2/promise');
require('dotenv').config(); // Load DB credentials from .env

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '1265',
  database: 'legalgpt',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});


module.exports = pool;
