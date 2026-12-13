const router = require('express').Router();
const { body, param } = require('express-validator');
const c = require('../controllers/subject.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const validate = require('../middleware/validate');

const idParam = param('id').isMongoId().withMessage('Invalid id');

router.use(authenticate, authorize('subjects:manage'));

router.get('/', c.list);
router.get('/:id', idParam, validate, c.getOne);
router.post(
  '/',
  [body('name').trim().notEmpty().withMessage('Subject name is required')],
  validate,
  c.create
);
router.put(
  '/:id',
  [idParam, body('name').optional().trim().notEmpty().withMessage('Subject name cannot be empty')],
  validate,
  c.update
);
router.delete('/:id', idParam, validate, c.remove);

module.exports = router;