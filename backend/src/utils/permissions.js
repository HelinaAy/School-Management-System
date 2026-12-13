// Single source of truth for RBAC. Used by the seed script (Day 1)
// and by the authorize() middleware (Day 2).
const ROLE_PERMISSIONS = {
  admin: [
    'users:manage',     // CRUD teachers & students
    'subjects:manage',  // CRUD subjects
    'grades:manage',    // CRUD grades
    'grades:assign',    // assign teachers/students/subjects to grades
    'students:read',
    'marks:create',
    'marks:update',
    'marks:read',
  ],
  teacher: ['students:read', 'marks:create', 'marks:update', 'marks:read'],
  student: ['marks:read-own'],
};

module.exports = { ROLE_PERMISSIONS };