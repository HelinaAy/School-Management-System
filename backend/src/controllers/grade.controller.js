const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination, searchFilter, paginated } = require('../utils/pagination');
const { Grade, User, Role, Subject, Mark } = require('../models');

const populateAll = [
  { path: 'teachers', select: 'name email' },
  { path: 'students', select: 'name email' },
  { path: 'subjects', select: 'name' },
];

const list = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = searchFilter(req.query.search, ['gradeName']);

  const [items, total] = await Promise.all([
    Grade.find(filter).sort('gradeName').skip(skip).limit(limit).populate(populateAll),
    Grade.countDocuments(filter),
  ]);
  res.json({ success: true, data: paginated(items, total, page, limit) });
});

const getOne = asyncHandler(async (req, res) => {
  const grade = await Grade.findById(req.params.id).populate(populateAll);
  if (!grade) throw new ApiError(404, 'Grade not found');
  res.json({ success: true, data: grade });
});

const create = asyncHandler(async (req, res) => {
  const grade = await Grade.create({ gradeName: req.body.gradeName });
  res.status(201).json({ success: true, message: 'Grade created', data: grade });
});

const update = asyncHandler(async (req, res) => {
  const grade = await Grade.findByIdAndUpdate(
    req.params.id,
    { gradeName: req.body.gradeName },
    { new: true, runValidators: true }
  ).populate(populateAll);
  if (!grade) throw new ApiError(404, 'Grade not found');
  res.json({ success: true, message: 'Grade updated', data: grade });
});

const remove = asyncHandler(async (req, res) => {
  if (await Mark.exists({ grade: req.params.id })) {
    throw new ApiError(409, 'This grade has marks recorded and cannot be deleted');
  }
  const grade = await Grade.findByIdAndDelete(req.params.id);
  if (!grade) throw new ApiError(404, 'Grade not found');
  res.json({ success: true, message: 'Grade deleted' });
});

// ---- Assignments: the request sends the FULL new list, which replaces the old one ----
const unique = (arr) => [...new Set((arr || []).map(String))];

const saveAssignment = async (req, res, field, label) => {
  const grade = await Grade.findByIdAndUpdate(
    req.params.id,
    { [field]: req.ids },
    { new: true }
  ).populate(populateAll);

  if (!grade) throw new ApiError(404, 'Grade not found');

  res.json({ success: true, message: `${label} assigned`, data: grade });
};

const assignUsers = (field, roleName) =>
  asyncHandler(async (req, res) => {
    console.log(`[GRADE DEBUG] ${field}: checking user IDs`);

    req.ids = unique(req.body[field]);

    console.log(`[GRADE DEBUG] ${field}: finding role`);

    const role = await Role.findOne({ name: roleName });

    console.log(`[GRADE DEBUG] ${field}: role found`);

    const count = await User.countDocuments({
      _id: { $in: req.ids },
      role: role._id,
    });

    console.log(`[GRADE DEBUG] ${field}: user count = ${count}`);

    if (count !== req.ids.length) {
      throw new ApiError(
        400,
        `Every id in "${field}" must belong to an existing ${roleName}`
      );
    }

    await saveAssignment(
      req,
      res,
      field,
      `${roleName.charAt(0).toUpperCase()}${roleName.slice(1)}s`
    );
  });
const assignSubjects = asyncHandler(async (req, res) => {
  req.ids = unique(req.body.subjects);
  const count = await Subject.countDocuments({ _id: { $in: req.ids } });
  if (count !== req.ids.length) throw new ApiError(400, 'Every id in "subjects" must be an existing subject');
  await saveAssignment(req, res, 'subjects', 'Subjects');
});

module.exports = {
  list,
  getOne,
  create,
  update,
  remove,
  assignTeachers: assignUsers('teachers', 'teacher'),
  assignStudents: assignUsers('students', 'student'),
  assignSubjects,
};