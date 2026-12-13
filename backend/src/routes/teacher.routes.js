const router = require('express').Router();
const { body, param, query } = require('express-validator');
const c = require('../controllers/teacher.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const validate = require('../middleware/validate');

const marksRule = body('marks')
  .isFloat({ min: 0, max: 100 })
  .withMessage('Marks must be a number between 0 and 100')
  .toFloat();

router.use(authenticate);

router.get('/students', authorize('students:read'), c.getMyStudents);

router.get(
  '/marks',
  authorize('marks:read'),
  [
    query('gradeId').optional().isMongoId().withMessage('Invalid gradeId'),
    query('subjectId').optional().isMongoId().withMessage('Invalid subjectId'),
    query('studentId').optional().isMongoId().withMessage('Invalid studentId'),
  ],
  validate,
  c.listMarks
);

router.post(
  '/marks',
  authorize('marks:create'),
  [
    body('studentId').isMongoId().withMessage('A valid studentId is required'),
    body('subjectId').isMongoId().withMessage('A valid subjectId is required'),
    body('gradeId').isMongoId().withMessage('A valid gradeId is required'),
    marksRule,
  ],
  validate,
  c.createMark
);

router.put(
  '/marks/:id',
  authorize('marks:update'),
  [param('id').isMongoId().withMessage('Invalid id'), marksRule],
  validate,
  c.updateMark
);

module.exports = router;