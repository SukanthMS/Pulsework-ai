const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const taskRoutes = require('./routes/taskRoutes');
const aiRoutes = require('./routes/aiRoutes');
const activityRoutes = require('./routes/activityRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// Trust first reverse proxy (Render / Vercel) for accurate req.ip and HTTPS cookies
app.set('trust proxy', 1);

// Set security-related HTTP headers
app.use(helmet());

function normalizeOrigin(origin) {
  return typeof origin === 'string' ? origin.trim().replace(/\/+$/, '') : '';
}

function getAllowedOrigins() {
  const origins = new Set(['http://localhost:5173']);

  if (process.env.CLIENT_URL) {
    for (const item of process.env.CLIENT_URL.split(',')) {
      const normalized = normalizeOrigin(item);
      if (normalized) origins.add(normalized);
    }
  }

  if (process.env.VERCEL_URL) {
    origins.add(`https://${normalizeOrigin(process.env.VERCEL_URL)}`);
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    origins.add(
      `https://${normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL)}`
    );
  }

  return origins;
}

const allowedOrigins = getAllowedOrigins();

function isOriginAllowed(origin) {
  if (!origin) return true;
  return allowedOrigins.has(normalizeOrigin(origin));
}

// Allow browser requests with HttpOnly cookies from configured frontend origins
app.use(
  cors({
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);

// Parse incoming JSON request bodies and cookies
app.use(express.json());
app.use(cookieParser());

// Remove '$' and '.' keys from user input to prevent NoSQL injection
app.use(mongoSanitize());

// Root route showing API status and available endpoints
app.get('/', (_req, res) => {
  res.status(200).json({
    message: 'PulseWorks AI Backend API is running.',
    endpoints: [
      '/api/health',
      '/api/auth',
      '/api/users',
      '/api/tasks',
      '/api/ai',
      '/api/activity',
    ],
  });
});

// Simple health check route
app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Mount resource routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/activity', activityRoutes);

// Catch unknown routes and handle all errors cleanly
app.use(notFound);
app.use(errorHandler);

module.exports = { app, isOriginAllowed };
