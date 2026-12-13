const router = require('express').Router();
const { body, param } = require('express-validator');
const c = require('../controllers/grade.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const validate = require('../middleware/validate');

const idParam = param('id').isMongoId().withMessage('Invalid id');
const nameRule = body('gradeName').trim().notEmpty().withMessage('Grade name is required');

// Rules for a body like { "teachers": ["id1", "id2"] }
const idList = (field) => [
  body(field).isArray().withMessage(`${field} must be an array of ids`),
  body(`${field}.*`).isMongoId().withMessage(`Every item in ${field} must be a valid id`),
];

router.use(authenticate);

// CRUD: needs grades:manage
router.get('/', authorize('grades:manage'), c.list);
router.get('/:id', authorize('grades:manage'), idParam, validate, c.getOne);
router.post('/', authorize('grades:manage'), nameRule, validate, c.create);
router.put('/:id', authorize('grades:manage'), idParam, nameRule, validate, c.update);
router.delete('/:id', authorize('grades:manage'), idParam, validate, c.remove);

// Assignments: needs grades:assign
router.put('/:id/teachers', authorize('grades:assign'), idParam, idList('teachers'), validate, c.assignTeachers);
router.put('/:id/students', authorize('grades:assign'), idParam, idList('students'), validate, c.assignStudents);
router.put('/:id/subjects', authorize('grades:assign'), idParam, idList('subjects'), validate, c.assignSubjects);

module.exports = router;