require('dotenv').config({ path: require('path').join(__dirname, '..', 'pulseworks-backend', '.env') });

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

module.exports = async function handler(req, res) {
  await ensureDatabaseConnection();
  return app(req, res);
};
