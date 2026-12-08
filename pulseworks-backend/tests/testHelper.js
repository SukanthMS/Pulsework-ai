const mongoose = require('mongoose');
const request = require('supertest');
const User = require('../src/models/User');
const Task = require('../src/models/Task');
const Activity = require('../src/models/Activity');
const { app } = require('../src/app');

const TEST_MONGO_URI =
  process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/pulseworks_jest_test';

async function connectTestDb() {
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'jest-test-jwt-secret';
  process.env.JWT_EXPIRES_IN = '1d';
  process.env.NODE_ENV = 'test';

  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(TEST_MONGO_URI);
  }
}

async function clearTestDb() {
  await Promise.all([
    User.deleteMany({}),
    Task.deleteMany({}),
    Activity.deleteMany({}),
  ]);
}

async function closeTestDb() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  }
}

// Create a user directly and return a Supertest agent logged in as that user
async function createAuthenticatedAgent({ name, email, password = 'password123', role = 'member' }) {
  const user = await User.create({ name, email, password, role });
  const agent = request.agent(app);
  await agent.post('/api/auth/login').send({ email, password }).expect(200);
  return { agent, user };
}

module.exports = {
  app,
  connectTestDb,
  clearTestDb,
  closeTestDb,
  createAuthenticatedAgent,
};
