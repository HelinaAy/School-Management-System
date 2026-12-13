const express = require('express');
const { body, param } = require('express-validator');
const makeUserController = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const validate = require('../middleware/validate');

const idParam = param('id').isMongoId().withMessage('Invalid id');

const createRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('A valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const updateRules = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('email').optional().trim().isEmail().withMessage('A valid email is required'),
  body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

// Returns a router for either 'teacher' or 'student'
const makeUserRoutes = (roleName) => {
  const c = makeUserController(roleName);
  const router = express.Router();

  router.use(authenticate, authorize('users:manage'));

  router.get('/', c.list);
  router.get('/:id', idParam, validate, c.getOne);
  router.post('/', createRules, validate, c.create);
  router.put('/:id', idParam, updateRules, validate, c.update);
  router.delete('/:id', idParam, validate, c.remove);

  return router;
};

module.exports = makeUserRoutes;