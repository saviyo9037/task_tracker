import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import app from '../src/app.js';
import { createCsrfToken } from '../src/middleware/csrf.js';
import User from '../src/models/User.js';
import {
  registerSchema,
  registrationFormSchema,
  loginSchema,
  taskSchema,
} from '../../shared/validation.js';

const email = 'demo@example.com';
const password = randomBytes(16).toString('hex');
const details = { name: 'Demo', email, password };
const task = { title: 'Test task', dueDate: '2028-02-29' };

test('auth normalizes email and preserves password whitespace and byte limits', () => {
  const parse = (value) =>
    loginSchema.safeParse({ email: ' Demo@Example.com ', password: value });
  assert.deepEqual(parse(' abcdef ').data, { email, password: ' abcdef ' });
  assert.ok(parse('é'.repeat(4)).success);
  assert.ok(parse('é'.repeat(36)).success);
  assert.equal(parse('é'.repeat(37)).success, false);
  assert.equal(parse('1234567').success, false);
  assert.equal(loginSchema.safeParse(details).success, false);
});

test('registration and login reject invalid fields before persistence', async () => {
  assert.equal(registerSchema.safeParse(details).success, true);
  assert.equal(
    registerSchema.safeParse({ ...details, confirmPassword: password }).success,
    false,
  );
  assert.equal(
    registrationFormSchema.safeParse({
      ...details,
      confirmPassword: 'different-password',
    }).success,
    false,
  );
  for (const change of [
    { name: '  ' },
    { name: 'a'.repeat(51) },
    { email: 'bad' },
    { email: 'a'.repeat(245) + '@example.com' },
    { role: 'admin' },
  ]) {
    assert.equal(
      registerSchema.safeParse({ ...details, ...change }).success,
      false,
    );
    await request(app)
      .post('/api/auth/register')
      .send({ ...details, ...change })
      .expect(400);
  }
  await request(app)
    .post('/api/auth/login')
    .send({ email, password: 'short' })
    .expect(400);
});

test('invalid credentials and duplicate email return safe errors', async (t) => {
  t.mock.method(User, 'findOne', () => ({
    select: (field) => (field === '_id' ? { lean: async () => ({}) } : null),
  }));
  const duplicate = await request(app)
    .post('/api/auth/register')
    .send(details)
    .expect(409);
  assert.equal(duplicate.body.error.code, 'EMAIL_IN_USE');
  const login = await request(app)
    .post('/api/auth/login')
    .send({ email, password })
    .expect(401);
  assert.equal(login.body.error.code, 'INVALID_CREDENTIALS');
});

test('task boundaries and calendar dates', () => {
  assert.equal(
    taskSchema.parse({
      ...task,
      title: '  abc  ',
      description: 'a'.repeat(1000),
    }).title,
    'abc',
  );
  assert.ok(
    taskSchema.safeParse({ title: 'a'.repeat(100), dueDate: '2000-01-01' })
      .success,
  );
  for (const dueDate of [
    '',
    '0000-01-01',
    '2025-02-29',
    '2026-04-31',
    '2026-13-01',
    '2026-1-1',
  ]) {
    assert.equal(taskSchema.safeParse({ ...task, dueDate }).success, false);
  }
});

test('authenticated create and edit return field errors and reject invalid queries', async () => {
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  const id = '0123456789abcdef01234567';
  const session = jwt.sign({}, process.env.JWT_SECRET, {
    subject: id,
    expiresIn: '1m',
  });
  const csrf = createCsrfToken(session);
  const cookie = `taskflow_token=${session}; taskflow_csrf=${csrf}`;
  const client = request(app);
  for (const change of [
    { title: '   ' },
    { title: 'a'.repeat(101) },
    { description: 'x'.repeat(1001) },
    { priority: 'Urgent' },
    { status: 'Invalid' },
    { dueDate: '2026-02-30' },
    { userId: id },
  ]) {
    for (const req of [
      client.post('/api/tasks'),
      client.put('/api/tasks/' + id),
    ]) {
      const result = await req
        .set('Cookie', cookie)
        .set('X-CSRF-Token', csrf)
        .send({ ...task, ...change })
        .expect(400);
      assert.equal(result.body.error.code, 'VALIDATION_ERROR');
      assert.ok(
        result.body.error.fields[
          change.userId ? 'request' : Object.keys(change)[0]
        ],
      );
    }
  }
  for (const query of [
    'page=0',
    'page=1.2',
    'limit=51',
    'limit=1e1',
    'status=bad',
    'sort=bad',
    'priority=bad',
    'search=' + 'a'.repeat(101),
    'page=1&page=2',
    'extra=1',
  ]) {
    await client
      .get('/api/tasks?' + query)
      .set('Cookie', cookie)
      .expect(400);
  }
  await client
    .get('/api/tasks/summary?search=x')
    .set('Cookie', cookie)
    .expect(400);
});

test('JSON parsing returns safe JSON errors', async () => {
  for (const [body, status] of [
    ['{', 400],
    [JSON.stringify({ text: 'x'.repeat(103000) }), 413],
  ]) {
    const result = await request(app)
      .post('/api/auth/login')
      .type('json')
      .send(body)
      .expect(status);
    assert.equal(result.body.success, false);
    assert.ok(result.body.error.code);
  }
});
