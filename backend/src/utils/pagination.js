const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Reads ?page=1&limit=10 from the URL (limit capped at 100)
const getPagination = (query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);
  return { page, limit, skip: (page - 1) * limit };
};

// Reads ?search=abc and builds a case-insensitive MongoDB filter over the given fields
const searchFilter = (search, fields) => {
  if (!search || !String(search).trim()) return {};
  const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
  return { $or: fields.map((f) => ({ [f]: regex })) };
};

const paginated = (items, total, page, limit) => ({
  items,
  pagination: { total, page, limit, pages: Math.ceil(total / limit) },
});

module.exports = { getPagination, searchFilter, paginated };