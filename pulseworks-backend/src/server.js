require('dotenv').config();
const http = require('http');
const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const taskRoutes = require('./routes/taskRoutes');
const aiRoutes = require('./routes/aiRoutes');
const activityRoutes = require('./routes/activityRoutes');
const { initSocket } = require('./socket');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();
const server = http.createServer(app);

// Set security-related HTTP headers
app.use(helmet());

// Allow browser requests with HttpOnly cookies from CLIENT_URL
const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without Origin (Postman/Thunder Client) or matching CLIENT_URL
      if (!origin || origin === allowedOrigin) {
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

// Initialize Socket.io with cookie auth
initSocket(server, allowedOrigin);

// Connect to MongoDB and start the HTTP + Socket.io server
async function startServer() {
  const port = process.env.PORT || 5000;
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('Missing MONGO_URI in .env file.');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    server.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
