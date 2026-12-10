const request = require('supertest');
const User = require('../src/models/User');
const {
  app,
  connectTestDb,
  clearTestDb,
  closeTestDb,
} = require('./testHelper');

beforeAll(connectTestDb);
beforeEach(clearTestDb);
afterAll(closeTestDb);

describe('Auth Routes (/api/auth)', () => {
  test('POST /api/auth/register creates a member, hashes password, and sets HttpOnly cookie', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Jane Doe',
        email: 'JANE@EXAMPLE.COM',
        password: 'password123',
        role: 'admin', // Should be stripped so public users cannot self-promote
      })
      .expect(201);

    expect(res.body.user.email).toBe('jane@example.com');
    expect(res.body.user.role).toBe('member');
    expect(res.body.user.password).toBeUndefined();

    const setCookie = res.headers['set-cookie']?.join(';') || '';
    expect(setCookie).toContain('token=');
    expect(setCookie).toContain('HttpOnly');

    const stored = await User.findOne({ email: 'jane@example.com' }).select('+password');
    expect(stored).not.toBeNull();
    expect(stored.password).not.toBe('password123');
  });

  test('POST /api/auth/register rejects duplicate email and invalid input', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Jane', email: 'jane@example.com', password: 'password123' })
      .expect(201);

    const dupRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Jane 2', email: 'jane@example.com', password: 'password123' })
      .expect(400);
    expect(dupRes.body.message).toMatch(/already exists/i);

    await request(app)
      .post('/api/auth/register')
      .send({ name: 'A', email: 'not-an-email', password: '123' })
      .expect(400);
  });

  test('POST /api/auth/login authenticates valid credentials and rejects wrong password', async () => {
    await User.create({
      name: 'Bob',
      email: 'bob@example.com',
      password: 'secret123',
      role: 'member',
    });

    await request(app)
      .post('/api/auth/login')
      .send({ email: 'bob@example.com', password: 'wrong-password' })
      .expect(401);

    const okRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'bob@example.com', password: 'secret123' })
      .expect(200);

    expect(okRes.body.user.email).toBe('bob@example.com');
    expect(okRes.body.user.password).toBeUndefined();
    expect(okRes.headers['set-cookie']?.join(';')).toContain('HttpOnly');
  });

  test('GET /api/auth/me and POST /api/auth/logout manage authenticated session', async () => {
    await request(app).get('/api/auth/me').expect(401);

    const agent = request.agent(app);
    await agent
      .post('/api/auth/register')
      .send({ name: 'Carol', email: 'carol@example.com', password: 'password123' })
      .expect(201);

    const meRes = await agent.get('/api/auth/me').expect(200);
    expect(meRes.body.user.email).toBe('carol@example.com');

    await agent.post('/api/auth/logout').expect(200);
    await agent.get('/api/auth/me').expect(401);
  });

  test('sets SameSite=None, Secure, HttpOnly, Path=/ in production and allows CORS origin', async () => {
    const prevNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    try {
      const res = await request(app)
        .post('/api/auth/register')
        .set('Origin', 'http://localhost:5173')
        .send({
          name: 'Prod Cookie User',
          email: 'prodcookie@example.com',
          password: 'password123',
        })
        .expect(201);

      expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
      expect(res.headers['access-control-allow-credentials']).toBe('true');

      const setCookie = res.headers['set-cookie']?.join(';') || '';
      expect(setCookie).toContain('HttpOnly');
      expect(setCookie).toContain('Secure');
      expect(setCookie).toContain('SameSite=None');
      expect(setCookie).toContain('Path=/');
    } finally {
      process.env.NODE_ENV = prevNodeEnv;
    }
  });
});
