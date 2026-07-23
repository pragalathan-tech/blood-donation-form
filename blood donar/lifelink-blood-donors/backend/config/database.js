// config/database.js
// Centralized MySQL connection pool.
// Credentials come ONLY from environment variables — never hardcoded.

const mysql = require('mysql2/promise');
require('dotenv').config();

const requiredVars = ['DB_HOST', 'DB_USER', 'DB_NAME'];
const missing = requiredVars.filter((v) => !process.env[v]);
if (missing.length) {
  // Fail fast with a clear message instead of silently connecting to nothing
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  console.error('Copy .env.example to .env and fill in your database credentials.');
  process.exit(1);
}

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true, // return DATE columns as 'YYYY-MM-DD' strings, not JS Date objects
});

// Verify connectivity at startup (does not crash the process — just logs a warning)
(async () => {
  try {
    const conn = await pool.getConnection();
    console.log('✅ Connected to MySQL database:', process.env.DB_NAME);
    conn.release();
  } catch (err) {
    console.error('❌ Could not connect to MySQL database:', err.message);
  }
})();

module.exports = pool;
