const jwt = require('jsonwebtoken');
const request = require('supertest');
const { User } = require('../models');
const { app, connect, disconnect, resetDb, createUser, makeUser, authed } = require('./helpers');

beforeAll(async () => {
  await connect();
  await resetDb();
  await createUser('admin', { email: 'admin@test.com', password: 'Admin@123' });
});
afterAll(disconnect);

describe('POST /api/auth/login', () => {
  test('logs in with correct credentials and returns a token', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'Admin@123' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.data.token).toBe('string');
    expect(res.body.data.user.role).toBe('admin');
    expect(res.body.data.user.permissions.length).toBeGreaterThan(0);
  });

  test('never returns the password or its hash', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'Admin@123' });
    expect(res.body.data.user.password).toBeUndefined();
    expect(JSON.stringify(res.body)).not.toContain('$2');
  });

  test('email is not case sensitive', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'ADMIN@TEST.COM', password: 'Admin@123' });
    expect(res.status).toBe(200);
  });

  test('wrong password gives 401', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'wrong' });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });

  test('unknown email gives the same 401 message (no user enumeration)', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'nobody@test.com', password: 'x' });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });

  test('empty body gives 400 with a list of errors', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  test('invalid email format gives 400', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'not-an-email', password: 'x' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/auth/me', () => {
  test('returns the current user with a valid token', async () => {
    const { token } = await makeUser('teacher', { email: 'me@test.com' });
    const res = await authed(token).get('/api/auth/me');
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe('me@test.com');
    expect(res.body.data.user.role).toBe('teacher');
  });

  test('401 without a token', async () => {
    const res = await authed(null).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('401 with a garbage token', async () => {
    const res = await authed('not.a.token').get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid token.');
  });

  test('401 with an expired token', async () => {
    const { user } = await makeUser('student');
    const expired = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: -10 });
    const res = await authed(expired).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/expired/i);
  });

  test('401 when the token belongs to a deleted user', async () => {
    const { user, token } = await makeUser('student');
    await User.findByIdAndDelete(user.id);
    const res = await authed(token).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

describe('Unknown routes', () => {
  test('return 404 in the standard JSON format', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});