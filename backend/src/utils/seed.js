require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const { Role, User } = require('../models');
const { ROLE_PERMISSIONS } = require('./permissions');

async function seed() {
  await connectDB();

  // 1. Roles with permissions (safe to re-run)
  const roles = {};
  for (const [name, permissions] of Object.entries(ROLE_PERMISSIONS)) {
    roles[name] = await Role.findOneAndUpdate(
      { name },
      { name, permissions },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
  console.log('Roles ready: admin, teacher, student');

  // 2. Default admin
  const email = (process.env.ADMIN_EMAIL || 'admin@school.com').toLowerCase();
  const exists = await User.findOne({ email });
  if (exists) {
    console.log('Admin already exists, skipping.');
  } else {
    await User.create({
      name: process.env.ADMIN_NAME || 'System Admin',
      email,
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 10),
      role: roles.admin._id,
    });
    console.log(`Admin created: ${email}`);
  }
  // 3. Demo teacher and student (for testing RBAC)
  const demoUsers = [
    { name: 'Demo Teacher', email: 'teacher@school.com', password: 'Teacher@123', role: roles.teacher._id },
    { name: 'Demo Student', email: 'student@school.com', password: 'Student@123', role: roles.student._id },
  ];
  for (const u of demoUsers) {
    if (!(await User.findOne({ email: u.email }))) {
      await User.create({ ...u, password: await bcrypt.hash(u.password, 10) });
      console.log(`Created: ${u.email}`);
    }
  }
  console.log('Seeding complete.');
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.connection.close());