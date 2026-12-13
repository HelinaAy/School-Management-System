const router = require('express').Router();
const { getMyMarks } = require('../controllers/student.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

router.use(authenticate, authorize('marks:read-own'));

router.get('/marks', getMyMarks);

module.exports = router;