// server.js
// Entry point — wires up Express, CORS, JSON parsing, and the donor routes.

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const donorRoutes = require('./routes/donorRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// --- Middleware ---
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*', // restrict this in production, e.g. 'http://localhost:5500'
    methods: ['GET', 'POST', 'DELETE'],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Health check ---
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'LifeLink Blood Donors API is running.' });
});

// --- Routes ---
app.use('/api/donors', donorRoutes);

// --- 404 handler ---
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// --- Global error handler (catches anything unexpected) ---
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({ success: false, message: 'Something went wrong on the server.' });
});

app.listen(PORT, () => {
  console.log(`🚀 LifeLink Blood Donors API running at http://localhost:${PORT}`);
});
