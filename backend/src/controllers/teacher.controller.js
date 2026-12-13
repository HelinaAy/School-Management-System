const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination, paginated } = require('../utils/pagination');
const { Grade, Mark } = require('../models');

const markPopulate = [
  { path: 'student', select: 'name email' },
  { path: 'subject', select: 'name' },
  { path: 'grade', select: 'gradeName' },
];

// GET /api/teacher/students
// The grades this teacher teaches, with each grade's students and subjects
const getMyStudents = asyncHandler(async (req, res) => {
  const grades = await Grade.find({ teachers: req.user._id })
    .sort('gradeName')
    .select('gradeName students subjects')
    .populate('students', 'name email')
    .populate('subjects', 'name');

  res.json({ success: true, data: grades });
});

// POST /api/teacher/marks
const createMark = asyncHandler(async (req, res) => {
  const { studentId, subjectId, gradeId, marks } = req.body;

  // Ownership check 1: the teacher must teach this grade
  const grade = await Grade.findOne({ _id: gradeId, teachers: req.user._id });
  if (!grade) throw new ApiError(403, 'You are not assigned to this grade');

  // Ownership check 2: the student must be in this grade
  if (!grade.students.some((id) => String(id) === String(studentId))) {
    throw new ApiError(400, 'This student is not in the selected grade');
  }

  // Check 3: the subject must be taught in this grade
  if (!grade.subjects.some((id) => String(id) === String(subjectId))) {
    throw new ApiError(400, 'This subject is not taught in the selected grade');
  }

  if (await Mark.exists({ student: studentId, subject: subjectId })) {
    throw new ApiError(409, 'Marks already exist for this student and subject. Use update instead.');
  }

  const mark = await Mark.create({
    student: studentId,
    subject: subjectId,
    grade: gradeId,
    teacher: req.user._id,
    marks,
  });
  await mark.populate(markPopulate);

  res.status(201).json({ success: true, message: 'Marks saved', data: mark });
});

// PUT /api/teacher/marks/:id
const updateMark = asyncHandler(async (req, res) => {
  const mark = await Mark.findById(req.params.id);
  if (!mark) throw new ApiError(404, 'Mark not found');

  // Ownership check: the teacher must teach the grade this mark belongs to
  const allowed = await Grade.exists({ _id: mark.grade, teachers: req.user._id });
  if (!allowed) throw new ApiError(403, 'You are not assigned to this grade');

  mark.marks = req.body.marks;
  mark.teacher = req.user._id;
  await mark.save(); // runs the 0-100 validation
  await mark.populate(markPopulate);

  res.json({ success: true, message: 'Marks updated', data: mark });
});

// GET /api/teacher/marks?gradeId=&subjectId=&studentId=&page=&limit=
const listMarks = asyncHandler(async (req, res) => {
  const grades = await Grade.find({ teachers: req.user._id }).select('_id');
  const gradeIds = grades.map((g) => String(g._id));

  const filter = { grade: { $in: gradeIds } };

  if (req.query.gradeId) {
    if (!gradeIds.includes(req.query.gradeId)) {
      throw new ApiError(403, 'You are not assigned to this grade');
    }
    filter.grade = req.query.gradeId;
  }
  if (req.query.subjectId) filter.subject = req.query.subjectId;
  if (req.query.studentId) filter.student = req.query.studentId;

  const { page, limit, skip } = getPagination(req.query);
  const [items, total] = await Promise.all([
    Mark.find(filter).sort('-updatedAt').skip(skip).limit(limit).populate(markPopulate),
    Mark.countDocuments(filter),
  ]);

  res.json({ success: true, data: paginated(items, total, page, limit) });
});

module.exports = { getMyStudents, createMark, updateMark, listMarks };