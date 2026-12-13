const asyncHandler = require('../utils/asyncHandler');
const { Grade, Mark } = require('../models');

// GET /api/student/marks
// Always scoped to the logged-in student. A student id is never taken from the URL or body.
const getMyMarks = asyncHandler(async (req, res) => {
  // 1. Subjects this student is enrolled in (through their grades)
  const grades = await Grade.find({ students: req.user._id })
    .select('gradeName subjects')
    .populate('subjects', 'name');

  const enrolled = new Map();
  grades.forEach((g) => g.subjects.forEach((s) => enrolled.set(String(s._id), s)));

  // 2. Marks only for those subjects
  const marks = await Mark.find({
    student: req.user._id,
    subject: { $in: [...enrolled.keys()] },
  })
    .sort('-updatedAt')
    .populate('subject', 'name')
    .populate('grade', 'gradeName')
    .populate('teacher', 'name');

  // 3. Summary
  const gradedIds = new Set(marks.map((m) => String(m.subject._id)));
  const total = marks.reduce((sum, m) => sum + m.marks, 0);

  res.json({
    success: true,
    data: {
      marks,
      summary: {
        enrolledSubjects: enrolled.size,
        gradedSubjects: marks.length,
        average: marks.length ? Math.round((total / marks.length) * 100) / 100 : null,
      },
      notYetGraded: [...enrolled.values()].filter((s) => !gradedIds.has(String(s._id))),
    },
  });
});

module.exports = { getMyMarks };