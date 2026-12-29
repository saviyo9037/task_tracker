import { test } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import app from '../src/app.js';
import { createCsrfToken } from '../src/middleware/csrf.js';
import User from '../src/models/User.js';
import Task from '../src/models/Task.js';

const secret = 'api-test-secret-with-enough-entropy';
const userId = '0123456789abcdef01234567';
const taskId = '111111111111111111111111';
const tokenFor = (id) => jwt.sign({}, secret, { subject: id, expiresIn: '1m' });
const cookieFor = (id) => `taskflow_token=${tokenFor(id)}`;
const withCsrf = (requestBuilder, id) => {
  const session = tokenFor(id);
  const csrf = createCsrfToken(session);
  return requestBuilder
    .set('Cookie', `taskflow_token=${session}; taskflow_csrf=${csrf}`)
    .set('X-CSRF-Token', csrf);
};

test('registration creates a session and exposes only safe user fields', async (t) => {
  process.env.JWT_SECRET = secret;
  const user = { _id: userId, name: 'Asha Rao', email: 'asha@example.com' };
  t.mock.method(User, 'findOne', () => ({
    select: () => ({ lean: async () => null }),
  }));
  let createdDocument;
  t.mock.method(User, 'create', async (value) => {
    createdDocument = value;
    return { ...user, passwordHash: value.passwordHash };
  });
  t.mock.method(User, 'findById', () => ({ lean: async () => user }));
  const password = 'a-strong-password';
  const response = await request(app)
    .post('/api/auth/register')
    .send({
      name: user.name,
      email: user.email,
      password,
    })
    .expect(201);

  assert.deepEqual(response.body.data, {
    id: userId,
    name: user.name,
    email: user.email,
  });
  assert.ok(await bcrypt.compare(password, createdDocument.passwordHash));
  const cookie = response.headers['set-cookie'][0];
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=Lax/i);
  const me = await request(app)
    .get('/api/auth/me')
    .set('Cookie', cookie)
    .expect(200);
  assert.deepEqual(me.body.data, response.body.data);
});

test('login issues a session and logout clears it', async (t) => {
  process.env.JWT_SECRET = secret;
  const password = 'a-strong-password';
  const user = {
    _id: userId,
    name: 'Asha Rao',
    email: 'asha@example.com',
    passwordHash: await bcrypt.hash(password, 4),
  };
  t.mock.method(User, 'findOne', () => ({ select: async () => user }));
  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: user.email, password })
    .expect(200);
  assert.deepEqual(login.body.data, {
    id: userId,
    name: user.name,
    email: user.email,
  });
  assert.match(login.headers['set-cookie'][0], /HttpOnly/i);
  const sessionCookie = login.headers['set-cookie'].find((cookie) =>
    cookie.startsWith('taskflow_token='),
  );
  const csrfCookie = login.headers['set-cookie'].find((cookie) =>
    cookie.startsWith('taskflow_csrf='),
  );
  const csrf = csrfCookie.split(';')[0].slice('taskflow_csrf='.length);
  const logout = await request(app)
    .post('/api/auth/logout')
    .set(
      'Cookie',
      `${sessionCookie.split(';')[0]}; ${csrfCookie.split(';')[0]}`,
    )
    .set('X-CSRF-Token', csrf)
    .expect(204);
  assert.match(logout.headers['set-cookie'][0], /Expires=Thu, 01 Jan 1970/i);
});

test('expired sessions fail and another user receives the same task 404', async (t) => {
  process.env.JWT_SECRET = secret;
  const expired = jwt.sign({}, secret, { subject: userId, expiresIn: -1 });
  await request(app)
    .get('/api/tasks')
    .set('Cookie', `taskflow_token=${expired}`)
    .expect(401);

  const otherUserId = 'abcdefabcdefabcdefabcdef';
  const lookup = t.mock.method(Task, 'findOne', () => ({
    lean: async () => null,
  }));
  const response = await request(app)
    .get(`/api/tasks/${taskId}`)
    .set('Cookie', cookieFor(otherUserId))
    .expect(404);
  assert.equal(response.body.error.code, 'TASK_NOT_FOUND');
  assert.deepEqual(lookup.mock.calls[0].arguments[0], {
    _id: taskId,
    userId: otherUserId,
  });
});

test('task CRUD persists owner scope and documented response statuses', async (t) => {
  process.env.JWT_SECRET = secret;
  const cookie = cookieFor(userId);
  const input = {
    title: 'Assessment task',
    description: '',
    status: 'Pending',
    priority: 'High',
    dueDate: '2028-02-29',
  };
  const saved = { ...input, _id: taskId, userId };
  const create = t.mock.method(Task, 'create', async (value) => ({
    ...value,
    _id: taskId,
  }));
  const get = t.mock.method(Task, 'findOne', () => ({
    lean: async () => saved,
  }));
  const update = t.mock.method(Task, 'findOneAndUpdate', () => ({
    lean: async () => ({ ...saved, status: 'Completed' }),
  }));
  const remove = t.mock.method(Task, 'deleteOne', async () => ({
    deletedCount: 1,
  }));

  const created = await withCsrf(request(app).post('/api/tasks'), userId)
    .send(input)
    .expect(201);
  assert.equal(created.body.data.title, input.title);
  assert.equal(create.mock.calls[0].arguments[0].userId, userId);
  const fetched = await request(app)
    .get(`/api/tasks/${taskId}`)
    .set('Cookie', cookie)
    .expect(200);
  assert.equal(fetched.body.data._id, taskId);
  const edited = await withCsrf(
    request(app).put(`/api/tasks/${taskId}`),
    userId,
  )
    .send({ ...input, status: 'Completed' })
    .expect(200);
  assert.equal(edited.body.data.status, 'Completed');
  assert.deepEqual(get.mock.calls[0].arguments[0], { _id: taskId, userId });
  assert.deepEqual(update.mock.calls[0].arguments[0], { _id: taskId, userId });
  await withCsrf(request(app).delete(`/api/tasks/${taskId}`), userId).expect(
    204,
  );
  assert.deepEqual(remove.mock.calls[0].arguments[0], { _id: taskId, userId });
});

test('task list builds owner-scoped combined filters and pagination metadata', async (t) => {
  process.env.JWT_SECRET = secret;
  const chain = {
    sort(value) {
      this.sortValue = value;
      return this;
    },
    skip(value) {
      this.skipValue = value;
      return this;
    },
    limit(value) {
      this.limitValue = value;
      return this;
    },
    lean: async () => [{ _id: taskId, title: 'Plan demo' }],
  };
  let queryFilter;
  t.mock.method(Task, 'find', (filter) => {
    queryFilter = filter;
    return chain;
  });
  t.mock.method(Task, 'countDocuments', async () => 21);
  const response = await request(app)
    .get(
      '/api/tasks?search=demo&status=Pending&priority=High&sort=dueDateDesc&page=2&limit=10',
    )
    .set('Cookie', cookieFor(userId))
    .expect(200);

  assert.equal(response.body.meta.page, 2);
  assert.equal(response.body.meta.totalPages, 3);
  assert.deepEqual(chain.sortValue, { dueDate: -1, _id: 1 });
  assert.equal(chain.skipValue, 10);
  assert.equal(chain.limitValue, 10);
  assert.equal(queryFilter.userId, userId);
  assert.equal(queryFilter.status, 'Pending');
  assert.equal(queryFilter.priority, 'High');
  assert.equal(queryFilter.title.$options, 'i');
});

test('summary aggregation scopes user, applies filters and fills zero statuses', async (t) => {
  process.env.JWT_SECRET = secret;
  let pipeline;
  t.mock.method(Task, 'aggregate', async (value) => {
    pipeline = value;
    return [
      { _id: 'Pending', count: 2 },
      { _id: 'Completed', count: 1 },
    ];
  });
  const response = await request(app)
    .get('/api/tasks/summary?priority=High')
    .set('Cookie', cookieFor(userId))
    .expect(200);
  assert.equal(pipeline[0].$match.userId.toString(), userId);
  assert.equal(pipeline[0].$match.priority, 'High');
  assert.deepEqual(response.body.data.counts, {
    Pending: 2,
    'In Progress': 0,
    Completed: 1,
  });
  assert.equal(response.body.data.total, 3);
});

test('empty task search returns an empty array and consistent pagination metadata', async (t) => {
  process.env.JWT_SECRET = secret;
  const chain = {
    sort() {
      return this;
    },
    skip() {
      return this;
    },
    limit() {
      return this;
    },
    lean: async () => [],
  };
  t.mock.method(Task, 'find', () => chain);
  t.mock.method(Task, 'countDocuments', async () => 0);
  const response = await request(app)
    .get('/api/tasks?search=missing&page=1&limit=10')
    .set('Cookie', cookieFor(userId))
    .expect(200);
  assert.deepEqual(response.body.data, []);
  assert.deepEqual(response.body.meta, {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
});

test('invalid task IDs return a validation error for read, update and delete', async () => {
  process.env.JWT_SECRET = secret;
  const cookie = cookieFor(userId);
  for (const invalid of ['not-an-object-id', 'abcdefghijkl']) {
    const get = await request(app)
      .get(`/api/tasks/${invalid}`)
      .set('Cookie', cookie)
      .expect(400);
    assert.equal(get.body.error.fields.id, 'Invalid task ID');
    await withCsrf(request(app).put(`/api/tasks/${invalid}`), userId)
      .send({})
      .expect(400);
    await withCsrf(request(app).delete(`/api/tasks/${invalid}`), userId).expect(
      400,
    );
  }
});

test('models declare the user-email and task-owner/date indexes', () => {
  const indexes = Task.schema.indexes().map(([keys]) => keys);
  assert.ok(indexes.some((keys) => keys.userId === 1 && keys.dueDate === 1));
  assert.equal(
    indexes.some((keys) => keys.userId === 1 && Object.keys(keys).length === 1),
    false,
  );
  assert.ok(
    User.schema
      .indexes()
      .some(([keys, options]) => keys.email === 1 && options.unique),
  );
});

test('Mongoose task validation rejects impossible dates without database access', async () => {
  const task = new Task({
    userId,
    title: 'Calendar validation',
    status: 'Pending',
    priority: 'Medium',
    dueDate: '2026-02-30',
  });
  await assert.rejects(task.validate(), /Use a valid calendar date/);
  task.dueDate = '2028-02-29';
  await assert.doesNotReject(task.validate());
});
