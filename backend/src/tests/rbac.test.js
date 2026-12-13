const mongoose = require('mongoose');
const { connect, disconnect, resetDb, makeUser, authed } = require('./helpers');

let admin, teacher, student;
const anId = () => new mongoose.Types.ObjectId().toString();

beforeAll(async () => {
  await connect();
  await resetDb();
  admin = await makeUser('admin');
  teacher = await makeUser('teacher');
  student = await makeUser('student');
});
afterAll(disconnect);

describe('Admin-only management endpoints', () => {
  const urls = ['/api/teachers', '/api/students', '/api/subjects', '/api/grades'];

  test.each(urls)('GET %s without a token gives 401', async (url) => {
    expect((await authed(null).get(url)).status).toBe(401);
  });
  test.each(urls)('GET %s as student gives 403', async (url) => {
    expect((await authed(student.token).get(url)).status).toBe(403);
  });
  test.each(urls)('GET %s as teacher gives 403', async (url) => {
    expect((await authed(teacher.token).get(url)).status).toBe(403);
  });
  test.each(urls)('GET %s as admin gives 200', async (url) => {
    expect((await authed(admin.token).get(url)).status).toBe(200);
  });
});

describe('Admin-only write actions', () => {
  test('teacher cannot create a student', async () => {
    const res = await authed(teacher.token).post('/api/students', { name: 'X', email: 'x@test.com', password: 'secret1' });
    expect(res.status).toBe(403);
  });

  test('student cannot delete a subject', async () => {
    expect((await authed(student.token).delete(`/api/subjects/${anId()}`)).status).toBe(403);
  });

  test('teacher cannot assign teachers to a grade', async () => {
    const res = await authed(teacher.token).put(`/api/grades/${anId()}/teachers`, { teachers: [] });
    expect(res.status).toBe(403);
  });

  test('student cannot create a grade', async () => {
    expect((await authed(student.token).post('/api/grades', { gradeName: 'Hack' })).status).toBe(403);
  });
});

describe('Teacher endpoints', () => {
  test('teacher can open their students list', async () => {
    expect((await authed(teacher.token).get('/api/teacher/students')).status).toBe(200);
  });
  test('student cannot open the teacher students list', async () => {
    expect((await authed(student.token).get('/api/teacher/students')).status).toBe(403);
  });
  test('no token gives 401', async () => {
    expect((await authed(null).get('/api/teacher/students')).status).toBe(401);
  });
  test('student cannot list teacher marks', async () => {
    expect((await authed(student.token).get('/api/teacher/marks')).status).toBe(403);
  });
  test('student cannot create marks', async () => {
    const res = await authed(student.token).post('/api/teacher/marks', {
      studentId: student.user.id, subjectId: anId(), gradeId: anId(), marks: 100,
    });
    expect(res.status).toBe(403);
  });
  test('student cannot update marks', async () => {
    expect((await authed(student.token).put(`/api/teacher/marks/${anId()}`, { marks: 100 })).status).toBe(403);
  });
});

describe('Student endpoint', () => {
  test('student can view their marks', async () => {
    expect((await authed(student.token).get('/api/student/marks')).status).toBe(200);
  });
  test('teacher cannot use the student endpoint', async () => {
    expect((await authed(teacher.token).get('/api/student/marks')).status).toBe(403);
  });
  test('admin cannot use the student endpoint', async () => {
    expect((await authed(admin.token).get('/api/student/marks')).status).toBe(403);
  });
  test('no token gives 401', async () => {
    expect((await authed(null).get('/api/student/marks')).status).toBe(401);
  });
});