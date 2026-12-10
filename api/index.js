import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

require('dotenv').config({
  path: path.join(__dirname, '..', 'pulseworks-backend', '.env'),
});

const { app } = require('../pulseworks-backend/src/app');
const { connectToMongoDB } = require('../pulseworks-backend/src/config/db');

let connectionPromise = null;

async function ensureDatabaseConnection() {
  if (connectionPromise) return connectionPromise;
  connectionPromise = connectToMongoDB().catch((error) => {
    connectionPromise = null;
    throw error;
  });
  return connectionPromise;
}

export default async function handler(req, res) {
  try {
    await ensureDatabaseConnection();
    return app(req, res);
  } catch (error) {
    console.error('Vercel API handler error:', error.message);
    return res.status(500).json({
      message: 'Database connection failed. Check MONGO_URI and Atlas network access.',
    });
  }
}
