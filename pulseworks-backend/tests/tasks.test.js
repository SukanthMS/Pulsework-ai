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

describe('Tasks CRUD & RBAC Routes (/api/tasks)', () => {
  test('rejects unauthenticated requests to /api/tasks', async () => {
    await request(app).get('/api/tasks').expect(401);
    await request(app)
      .post('/api/tasks')
      .send({ title: 'Test', description: 'Unauthenticated', dueDate: '2026-12-15' })
      .expect(401);
  });

  test('member can create, read, update, and delete own tasks', async () => {
    const { agent, user } = await createAuthenticatedAgent({
      name: 'Member One',
      email: 'member1@example.com',
      role: 'member',
    });

    const createRes = await agent
      .post('/api/tasks')
      .send({
        title: 'Write Jest tests',
        description: 'Add coverage for task CRUD routes',
        priority: 'high',
        dueDate: '2026-12-20',
      })
      .expect(201);

    const taskId = createRes.body._id;
    expect(createRes.body.title).toBe('Write Jest tests');
    expect(createRes.body.createdBy._id).toBe(user._id.toString());

    const listRes = await agent.get('/api/tasks').expect(200);
    expect(listRes.body).toHaveLength(1);

    const getRes = await agent.get(`/api/tasks/${taskId}`).expect(200);
    expect(getRes.body._id).toBe(taskId);

    const updateRes = await agent
      .put(`/api/tasks/${taskId}`)
      .send({ status: 'done', title: 'Write Jest tests (done)' })
      .expect(200);
    expect(updateRes.body.status).toBe('done');
    expect(updateRes.body.title).toBe('Write Jest tests (done)');

    await agent.delete(`/api/tasks/${taskId}`).expect(200);
    await agent.get(`/api/tasks/${taskId}`).expect(404);
  });

  test('enforces ownership for members and full access for admins', async () => {
    const { agent: memberA } = await createAuthenticatedAgent({
      name: 'Member A',
      email: 'membera@example.com',
      role: 'member',
    });
    const { agent: memberB } = await createAuthenticatedAgent({
      name: 'Member B',
      email: 'memberb@example.com',
      role: 'member',
    });
    const { agent: admin } = await createAuthenticatedAgent({
      name: 'Admin User',
      email: 'admin@example.com',
      role: 'admin',
    });

    const taskARes = await memberA
      .post('/api/tasks')
      .send({
        title: 'Member A private task',
        description: 'Only A and admin should access this',
        dueDate: '2026-12-22',
      })
      .expect(201);
    const taskId = taskARes.body._id;

    // Member B cannot see, read, update, or delete Member A's task
    const listB = await memberB.get('/api/tasks').expect(200);
    expect(listB.body).toHaveLength(0);
    await memberB.get(`/api/tasks/${taskId}`).expect(403);
    await memberB.put(`/api/tasks/${taskId}`).send({ status: 'done' }).expect(403);
    await memberB.delete(`/api/tasks/${taskId}`).expect(403);

    // Admin can list, update, and delete Member A's task
    const adminList = await admin.get('/api/tasks').expect(200);
    expect(adminList.body).toHaveLength(1);

    await admin.put(`/api/tasks/${taskId}`).send({ priority: 'low' }).expect(200);
    await admin.delete(`/api/tasks/${taskId}`).expect(200);
  });

  test('validates task fields, ObjectId format, and 5 MB image attachment rules', async () => {
    const { agent } = await createAuthenticatedAgent({
      name: 'Validator',
      email: 'validator@example.com',
      role: 'member',
    });

    await agent.get('/api/tasks/not-an-id').expect(400);

    await agent
      .post('/api/tasks')
      .send({ title: 'No', description: 'Bad', dueDate: 'invalid' })
      .expect(400);

    // Reject non-image attachment
    const badMimeRes = await agent
      .post('/api/tasks')
      .field('title', 'Upload text file')
      .field('description', 'Should fail image validation')
      .field('dueDate', '2026-12-25')
      .attach('attachment', Buffer.from('not an image'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      })
      .expect(400);
    expect(badMimeRes.body.message).toMatch(/image/i);

    // Reject attachment larger than 5 MB
    const oversizedBuffer = Buffer.alloc(5 * 1024 * 1024 + 1);
    const tooBigRes = await agent
      .post('/api/tasks')
      .field('title', 'Upload oversized file')
      .field('description', 'Should fail 5 MB limit')
      .field('dueDate', '2026-12-25')
      .attach('attachment', oversizedBuffer, {
        filename: 'huge.png',
        contentType: 'image/png',
      })
      .expect(400);
    expect(tooBigRes.body.message).toMatch(/5 MB/i);
  });
});
