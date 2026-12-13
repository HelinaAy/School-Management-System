const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { User } = require('../models');

const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new ApiError(401, 'Authentication required. Please log in.');
  }

  // Throws JsonWebTokenError / TokenExpiredError, handled in errorHandler
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  // Load the user fresh from the DB so role/permission changes apply immediately
  const user = await User.findById(decoded.id).populate('role');
  if (!user) throw new ApiError(401, 'User no longer exists.');

  req.user = user;
  next();
});

module.exports = { authenticate };