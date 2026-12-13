const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination, searchFilter, paginated } = require('../utils/pagination');
const { Subject, Grade, Mark } = require('../models');

const list = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = searchFilter(req.query.search, ['name', 'description']);

  const [items, total] = await Promise.all([
    Subject.find(filter).sort('name').skip(skip).limit(limit),
    Subject.countDocuments(filter),
  ]);
  res.json({ success: true, data: paginated(items, total, page, limit) });
});

const getOne = asyncHandler(async (req, res) => {
  const subject = await Subject.findById(req.params.id);
  if (!subject) throw new ApiError(404, 'Subject not found');
  res.json({ success: true, data: subject });
});

const create = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const subject = await Subject.create({ name, description });
  res.status(201).json({ success: true, message: 'Subject created', data: subject });
});

const update = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const subject = await Subject.findByIdAndUpdate(
    req.params.id,
    { name, description },
    { new: true, runValidators: true }
  );
  if (!subject) throw new ApiError(404, 'Subject not found');
  res.json({ success: true, message: 'Subject updated', data: subject });
});

const remove = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if ((await Grade.exists({ subjects: id })) || (await Mark.exists({ subject: id }))) {
    throw new ApiError(409, 'Subject is in use by a grade or has marks, so it cannot be deleted');
  }
  const subject = await Subject.findByIdAndDelete(id);
  if (!subject) throw new ApiError(404, 'Subject not found');
  res.json({ success: true, message: 'Subject deleted' });
});

module.exports = { list, getOne, create, update, remove };