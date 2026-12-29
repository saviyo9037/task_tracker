import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { taskSchema, taskQuerySchema } from '../src/schemas/taskSchemas.js';

for (const path of ['/api/tasks', '/api/tasks/summary', '/api/auth/me']) {
  test('anonymous GET ' + path, async () => {
    const response = await request(app).get(path).expect(401);
    assert.equal(response.body.error.code, 'UNAUTHENTICATED');
  });
}

test('invalid login data', async () => {
  await request(app).post('/api/auth/login').send({}).expect(400);
});

test('invalid task fields', () => {
  const task = { title: 'Plan demo', dueDate: '2028-02-29' };
  assert.ok(taskSchema.safeParse(task).success);
  for (const change of [{ title: '   ' }, { dueDate: '2027-02-29' }, { status: 'Unknown' }, { userId: 'other' }]) {
    assert.equal(taskSchema.safeParse({ ...task, ...change }).success, false);
  }
});

test('dashboard filters and pagination', () => {
  const query = { search: 'demo', status: 'Pending', priority: 'High', sort: 'dueDateAsc', page: '2', limit: '10' };
  assert.equal(taskQuerySchema.parse(query).page, 2);
  assert.equal(taskQuerySchema.safeParse({ ...query, limit: '51' }).success, false);
});
test('session throttling leaves login and registration available', async () => {
  const client = request(app);
  for (let i = 0; i < 60; i++) {
    await client.get('/api/auth/me').set('Cookie', 'taskflow_token=invalid');
  }
  const result = await client.get('/api/auth/me').expect(429);
  assert.equal(result.body.error.code, 'RATE_LIMITED');
  assert.ok(result.headers['retry-after']);
  await client.post('/api/auth/login').send({}).expect(400);
  await client.post('/api/auth/register').send({}).expect(400);
});
