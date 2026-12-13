const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { User } = require('../models');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role.name }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role.name,
  permissions: user.role.permissions,
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // password has select:false, so request it explicitly
  const user = await User.findOne({ email: email.toLowerCase() })
    .select('+password')
    .populate('role');

  // Same message for both cases so attackers can't tell which emails exist
  const valid = user && (await bcrypt.compare(password, user.password));
  if (!valid) throw new ApiError(401, 'Invalid email or password');

  res.json({
    success: true,
    message: 'Login successful',
    data: { token: signToken(user), user: publicUser(user) },
  });
});

// GET /api/auth/me
const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: publicUser(req.user) } });
});

module.exports = { login, me };