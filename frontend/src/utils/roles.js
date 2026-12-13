// Where each role lands after login
export const ROLE_HOME = {
  admin: '/admin',
  teacher: '/teacher',
  student: '/student',
};

export const homeFor = (role) => ROLE_HOME[role] || '/login';