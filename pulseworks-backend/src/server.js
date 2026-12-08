require('dotenv').config();
const http = require('http');
const mongoose = require('mongoose');

const { app, allowedOrigin } = require('./app');
const { initSocket } = require('./socket');

const server = http.createServer(app);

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
