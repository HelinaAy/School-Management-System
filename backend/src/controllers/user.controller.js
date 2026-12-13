const bcrypt = require('bcryptjs');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination, searchFilter, paginated } = require('../utils/pagination');
const { User, Role, Grade, Mark } = require('../models');

// roleName is 'teacher' or 'student'
const makeUserController = (roleName) => {
  const Label = roleName.charAt(0).toUpperCase() + roleName.slice(1);

  const getRole = async () => {
    const role = await Role.findOne({ name: roleName });
    if (!role) throw new ApiError(500, 'Roles are not seeded. Run: npm run seed');
    return role;
  };

  const findOrFail = async (id, role) => {
    const user = await User.findOne({ _id: id, role: role._id });
    if (!user) throw new ApiError(404, `${Label} not found`);
    return user;
  };

  const list = asyncHandler(async (req, res) => {
    const role = await getRole();
    const { page, limit, skip } = getPagination(req.query);
    const filter = { role: role._id, ...searchFilter(req.query.search, ['name', 'email']) };

    const [items, total] = await Promise.all([
      User.find(filter).sort('-createdAt').skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);
    res.json({ success: true, data: paginated(items, total, page, limit) });
  });

  const getOne = asyncHandler(async (req, res) => {
    const role = await getRole();
    const user = await findOrFail(req.params.id, role);
    res.json({ success: true, data: user });
  });

  const create = asyncHandler(async (req, res) => {
    const role = await getRole();
    const { name, email, password } = req.body;
    const user = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 10),
      role: role._id,
    });
    res.status(201).json({ success: true, message: `${Label} created`, data: user });
  });

  const update = asyncHandler(async (req, res) => {
    const role = await getRole();
    const user = await findOrFail(req.params.id, role);
    const { name, email, password } = req.body;

    if (name) user.name = name;
    if (email) user.email = email;
    if (password) user.password = await bcrypt.hash(password, 10);

    await user.save();
    res.json({ success: true, message: `${Label} updated`, data: user });
  });

  const remove = asyncHandler(async (req, res) => {
    const role = await getRole();
    const user = await findOrFail(req.params.id, role);

    if (roleName === 'teacher') {
      // A teacher who has given marks can't be deleted (it would orphan those marks)
      if (await Mark.exists({ teacher: user._id })) {
        throw new ApiError(409, 'This teacher has assigned marks and cannot be deleted');
      }
      await Grade.updateMany({ teachers: user._id }, { $pull: { teachers: user._id } });
    } else {
      // A student's marks and grade memberships are removed with them
      await Mark.deleteMany({ student: user._id });
      await Grade.updateMany({ students: user._id }, { $pull: { students: user._id } });
    }

    await user.deleteOne();
    res.json({ success: true, message: `${Label} deleted` });
  });

  return { list, getOne, create, update, remove };
};

module.exports = makeUserController;