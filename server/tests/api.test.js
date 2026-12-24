
import { beforeAll, afterAll, test, expect } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import { User } from '../src/models.js';

let db;

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret';
  db = await MongoMemoryServer.create({
  instance: {
    launchTimeout: 60000
  }
});
  await mongoose.connect(db.getUri());
  await User.init();
}, 120000);

afterAll(async () => {
  await mongoose.disconnect();

  if (db) {
    await db.stop();
  }
});

const register = async (email) => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test', email, password: 'password123' });

  return {
    token: res.body.token,
    userId: res.body.user.id,
    auth: { Authorization: `Bearer ${res.body.token}` }
  };
};

test('validation, privacy and permissions', async () => {
  const a = await register('a@test.com');
  const b = await register('b@test.com');

  const bad = await request(app)
    .post('/api/tickets')
    .set(a.auth)
    .send({});

  expect(bad.status).toBe(400);

  const made = await request(app)
    .post('/api/tickets')
    .set(a.auth)
    .send({
      title: 'VPN down',
      description: 'Cannot connect',
      category: 'Network'
    });

  expect(made.status).toBe(201);

  const url = `/api/tickets/${made.body._id}`;

  expect(
    (await request(app).get(url).set(b.auth)).status
  ).toBe(404);

  expect(
    (await request(app)
      .patch(url + '/status')
      .set(a.auth)
      .send({ status: 'Resolved' })).status
  ).toBe(403);

  expect(
    (await request(app).get('/api/tickets')).status
  ).toBe(401);
});

test('agent status workflow', async () => {
  const requester = await register('requester@test.com');
  const agent = await register('agent@test.com');

  // Promote the second user to agent in the test database.
  await User.findByIdAndUpdate(agent.userId, { role: 'agent' });

  const made = await request(app)
    .post('/api/tickets')
    .set(requester.auth)
    .send({
      title: 'Internet issue',
      description: 'Internet is not working',
      category: 'Network'
    });

  expect(made.status).toBe(201);

  const url = `/api/tickets/${made.body._id}`;

  // Open -> Resolved should fail.
  const invalid = await request(app)
    .patch(url + '/status')
    .set(agent.auth)
    .send({ status: 'Resolved' });

  expect(invalid.status).toBe(400);

  // Open -> In Progress should succeed.
  const inProgress = await request(app)
    .patch(url + '/status')
    .set(agent.auth)
    .send({ status: 'In Progress' });

  expect(inProgress.status).toBe(200);
  expect(inProgress.body.status).toBe('In Progress');

  // In Progress -> Resolved should succeed.
  const resolved = await request(app)
    .patch(url + '/status')
    .set(agent.auth)
    .send({ status: 'Resolved' });

  expect(resolved.status).toBe(200);
  expect(resolved.body.status).toBe('Resolved');
});
