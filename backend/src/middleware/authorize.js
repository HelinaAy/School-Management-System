const ApiError = require('../utils/ApiError');

// Usage: router.post('/marks', authenticate, authorize('marks:create'), handler)
// The user must have ALL the listed permissions.
const authorize =
  (...required) =>
  (req, res, next) => {
    if (!req.user) return next(new ApiError(401, 'Authentication required.'));

    const owned = req.user.role.permissions || [];
    const allowed = required.every((p) => owned.includes(p));

    if (!allowed) {
      return next(new ApiError(403, 'You do not have permission to perform this action.'));
    }
    next();
  };

module.exports = { authorize };