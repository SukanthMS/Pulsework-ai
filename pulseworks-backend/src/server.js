require('dotenv').config();
const http = require('http');

const { app, isOriginAllowed } = require('./app');
const { connectToMongoDB, disconnectFromMongoDB } = require('./config/db');
const { initSocket } = require('./socket');

const server = http.createServer(app);

// Initialize Socket.io with cookie auth
initSocket(server, isOriginAllowed);

// Connect to MongoDB and start the HTTP + Socket.io server
async function startServer() {
  const port = process.env.PORT || 5000;

  try {
    await connectToMongoDB();

    server.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

async function shutdown() {
  await disconnectFromMongoDB();
  server.close(() => process.exit(0));
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

startServer();
