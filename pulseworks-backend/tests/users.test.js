const request = require('supertest');
const {
  app,
  connectTestDb,
  clearTestDb,
  closeTestDb,
  createAuthenticatedAgent,
} = require('./testHelper');

beforeAll(connectTestDb);
beforeEach(clearTestDb);
afterAll(closeTestDb);

describe('Users CRUD & Admin RBAC Routes (/api/users)', () => {
  test('blocks unauthenticated and non-admin member access with 401/403', async () => {
    await request(app).get('/api/users').expect(401);

    const { agent: memberAgent, user: memberUser } = await createAuthenticatedAgent({
      name: 'Regular Member',
      email: 'member@example.com',
      role: 'member',
    });

    await memberAgent.get('/api/users').expect(403);
    await memberAgent
      .post('/api/users')
      .send({ name: 'New', email: 'new@example.com', password: 'password123' })
      .expect(403);
    await memberAgent
      .put(`/api/users/${memberUser._id}`)
      .send({ role: 'admin' })
      .expect(403);
    await memberAgent.delete(`/api/users/${memberUser._id}`).expect(403);
  });

  test('admin can create, list, inspect, update role, and delete users', async () => {
    const { agent: adminAgent } = await createAuthenticatedAgent({
      name: 'Root Admin',
      email: 'rootadmin@example.com',
      role: 'admin',
    });

    const createRes = await adminAgent
      .post('/api/users')
      .send({
        name: 'Team Member',
        email: 'team@example.com',
        password: 'password123',
        role: 'member',
      })
      .expect(201);

    const createdId = createRes.body._id;
    expect(createRes.body.role).toBe('member');
    expect(createRes.body.password).toBeUndefined();

    const listRes = await adminAgent.get('/api/users').expect(200);
    expect(listRes.body).toHaveLength(2);

    const getRes = await adminAgent.get(`/api/users/${createdId}`).expect(200);
    expect(getRes.body.email).toBe('team@example.com');

    const updateRes = await adminAgent
      .put(`/api/users/${createdId}`)
      .send({ role: 'admin', name: 'Promoted Admin' })
      .expect(200);
    expect(updateRes.body.role).toBe('admin');
    expect(updateRes.body.name).toBe('Promoted Admin');

    await adminAgent.delete(`/api/users/${createdId}`).expect(200);
    await adminAgent.get(`/api/users/${createdId}`).expect(404);
    await adminAgent.get('/api/users/invalid-id').expect(400);
  });
});
