require('./setup-env'); // loads .env and switches to the test database
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const request = require('supertest');
const app = require('../app');
const connectDB = require('../config/db');
const { Role, User } = require('../models');
const { ROLE_PERMISSIONS } = require('../utils/permissions');

// Connect and make sure unique indexes exist before any test runs
const connect = async () => {
  await connectDB();

  await Promise.all(
    Object.values(mongoose.models).map((model) => model.init())
  );
};

const disconnect = () => mongoose.connection.close();

// Empty every collection and recreate the three roles
const resetDb = async () => {
  await Promise.all(Object.values(mongoose.connection.collections).map((c) => c.deleteMany({})));
  for (const [name, permissions] of Object.entries(ROLE_PERMISSIONS)) {
    await Role.create({ name, permissions });
  }
};

let counter = 0;

const createUser = async (roleName, overrides = {}) => {
  const role = await Role.findOne({ name: roleName });
  counter += 1;
  const password = overrides.password || 'Pass@123';
  const user = await User.create({
    name: overrides.name || `${roleName} ${counter}`,
    email: overrides.email || `${roleName}${counter}@test.com`,
    password: await bcrypt.hash(password, 10),
    role: role._id,
  });
  return { user, password };
};

const loginAs = async (user, password = 'Pass@123') => {
  const res = await request(app).post('/api/auth/login').send({ email: user.email, password });
  return res.body.data.token;
};

// Create a user and log them in: returns { user, token }
const makeUser = async (roleName, overrides = {}) => {
  const { user, password } = await createUser(roleName, overrides);
  const token = await loginAs(user, password);
  return { user, token };
};

// Request helper that sends the Bearer token (pass null for "not logged in")
const authed = (token) => {
  const set = (req) => (token ? req.set('Authorization', `Bearer ${token}`) : req);
  return {
    get: (url) => set(request(app).get(url)),
    post: (url, body) => set(request(app).post(url)).send(body),
    put: (url, body) => set(request(app).put(url)).send(body),
    delete: (url) => set(request(app).delete(url)),
  };
};

module.exports = { app, connect, disconnect, resetDb, createUser, loginAs, makeUser, authed };