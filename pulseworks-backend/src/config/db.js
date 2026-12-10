const dns = require('dns');
const mongoose = require('mongoose');

// Connect Mongoose to MongoDB Atlas (or local MongoDB) using MONGO_URI from .env
async function connectToMongoDB() {
  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('Missing MONGO_URI in .env file.');
  }

  // Fallback to public DNS if Node's c-ares resolver defaults to 127.0.0.1 on Windows
  if (
    mongoUri.startsWith('mongodb+srv://') &&
    dns.getServers().includes('127.0.0.1')
  ) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  await mongoose.connect(mongoUri);
  console.log('You successfully connected to MongoDB!');
  return mongoose.connection;
}

// Call this when the application terminates
async function disconnectFromMongoDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}

module.exports = {
  connectToMongoDB,
  disconnectFromMongoDB,
};
