const { connect, disconnect, resetDb, makeUser, authed, app } = require('./helpers');
const request = require('supertest');

let admin, A;

beforeAll(async () => {
  await connect();
  await resetDb();
  admin = await makeUser('admin');
  A = authed(admin.token);
});
afterAll(disconnect);

describe('Teachers', () => {
  let teacher;

  test('create a teacher', async () => {
    const res = await A.post('/api/teachers', { name: 'Abel Tesfaye', email: 'abel@test.com', password: 'Teacher@123' });
    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('Abel Tesfaye');
    expect(res.body.data.password).toBeUndefined();
    teacher = res.body.data;
  });

  test('the new teacher really has the teacher role and can log in', async () => {
    const login = await request(app).post('/api/auth/login').send({ email: 'abel@test.com', password: 'Teacher@123' });
    expect(login.status).toBe(200);
    expect(login.body.data.user.role).toBe('teacher');
  });

  test('a "role" sent in the body cannot create an admin', async () => {
    const res = await A.post('/api/teachers', { name: 'Sneaky', email: 'sneaky@test.com', password: 'secret1', role: 'admin' });
    expect(res.status).toBe(201);
    const login = await request(app).post('/api/auth/login').send({ email: 'sneaky@test.com', password: 'secret1' });
    expect(login.body.data.user.role).toBe('teacher');
  });

  test('duplicate email gives 409', async () => {
    const res = await A.post('/api/teachers', { name: 'Other', email: 'abel@test.com', password: 'Teacher@123' });
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/email/i);
  });

  test('short password gives 400', async () => {
    const res = await A.post('/api/teachers', { name: 'Short', email: 'short@test.com', password: '123' });
    expect(res.status).toBe(400);
    expect(JSON.stringify(res.body.errors)).toMatch(/6 characters/);
  });

  test('invalid email gives 400', async () => {
    const res = await A.post('/api/teachers', { name: 'Bad', email: 'nope', password: 'secret1' });
    expect(res.status).toBe(400);
  });

  test('missing name gives 400', async () => {
    const res = await A.post('/api/teachers', { email: 'noname@test.com', password: 'secret1' });
    expect(res.status).toBe(400);
  });

  test('list returns teachers only, with pagination info', async () => {
    await A.post('/api/students', { name: 'Not A Teacher', email: 'student1@test.com', password: 'secret1' });
    const res = await A.get('/api/teachers');
    expect(res.status).toBe(200);
    const emails = res.body.data.items.map((u) => u.email);
    expect(emails).toContain('abel@test.com');
    expect(emails).not.toContain('student1@test.com');
    expect(res.body.data.pagination.total).toBe(2);
  });

  test('search filters by name', async () => {
    const res = await A.get('/api/teachers?search=abel');
    expect(res.body.data.items).toHaveLength(1);
    expect(res.body.data.items[0].email).toBe('abel@test.com');
  });

  test('pagination limits the page size', async () => {
    const res = await A.get('/api/teachers?page=1&limit=1');
    expect(res.body.data.items).toHaveLength(1);
    expect(res.body.data.pagination.pages).toBe(2);
  });

  test('get one teacher', async () => {
    const res = await A.get(`/api/teachers/${teacher._id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe('abel@test.com');
  });

  test('a student id on the teachers route gives 404', async () => {
    const list = await A.get('/api/students');
    const res = await A.get(`/api/teachers/${list.body.data.items[0]._id}`);
    expect(res.status).toBe(404);
  });

  test('invalid id gives 400', async () => {
    const res = await A.get('/api/teachers/abc');
    expect(res.status).toBe(400);
  });

  test('update the name', async () => {
    const res = await A.put(`/api/teachers/${teacher._id}`, { name: 'Abel T.' });
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Abel T.');
  });

  test('updating to an existing email gives 409', async () => {
    const res = await A.put(`/api/teachers/${teacher._id}`, { email: 'sneaky@test.com' });
    expect(res.status).toBe(409);
  });

  test('changing the password works for the next login', async () => {
    await A.put(`/api/teachers/${teacher._id}`, { password: 'NewPass@123' });
    const oldLogin = await request(app).post('/api/auth/login').send({ email: 'abel@test.com', password: 'Teacher@123' });
    const newLogin = await request(app).post('/api/auth/login').send({ email: 'abel@test.com', password: 'NewPass@123' });
    expect(oldLogin.status).toBe(401);
    expect(newLogin.status).toBe(200);
  });

  test('delete a teacher, then it is gone', async () => {
    const del = await A.delete(`/api/teachers/${teacher._id}`);
    expect(del.status).toBe(200);
    expect((await A.get(`/api/teachers/${teacher._id}`)).status).toBe(404);
  });
});

describe('Students', () => {
  let student;

  test('create, read, update and delete a student', async () => {
    const created = await A.post('/api/students', { name: 'Sara Bekele', email: 'sara@test.com', password: 'Student@123' });
    expect(created.status).toBe(201);
    student = created.body.data;

    expect((await A.get(`/api/students/${student._id}`)).status).toBe(200);

    const updated = await A.put(`/api/students/${student._id}`, { name: 'Sara B.' });
    expect(updated.body.data.name).toBe('Sara B.');

    expect((await A.delete(`/api/students/${student._id}`)).status).toBe(200);
    expect((await A.get(`/api/students/${student._id}`)).status).toBe(404);
  });

  test('duplicate student email gives 409', async () => {
    await A.post('/api/students', { name: 'One', email: 'dup@test.com', password: 'secret1' });
    const res = await A.post('/api/students', { name: 'Two', email: 'dup@test.com', password: 'secret1' });
    expect(res.status).toBe(409);
  });
});

describe('Subjects', () => {
  let subject;

  test('create a subject', async () => {
    const res = await A.post('/api/subjects', { name: 'Mathematics', description: 'Algebra' });
    expect(res.status).toBe(201);
    subject = res.body.data;
  });

  test('duplicate subject name gives 409', async () => {
    expect((await A.post('/api/subjects', { name: 'Mathematics' })).status).toBe(409);
  });

  test('empty name gives 400', async () => {
    expect((await A.post('/api/subjects', { name: '   ' })).status).toBe(400);
  });

  test('update a subject', async () => {
    const res = await A.put(`/api/subjects/${subject._id}`, { name: 'Maths', description: 'Updated' });
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Maths');
  });

  test('delete an unused subject', async () => {
    expect((await A.delete(`/api/subjects/${subject._id}`)).status).toBe(200);
  });
});

describe('Grades and assignments', () => {
  let grade, teacher, student, subject;

  beforeAll(async () => {
    teacher = (await A.post('/api/teachers', { name: 'Grade Teacher', email: 'gt@test.com', password: 'secret1' })).body.data;
    student = (await A.post('/api/students', { name: 'Grade Student', email: 'gs@test.com', password: 'secret1' })).body.data;
    subject = (await A.post('/api/subjects', { name: 'Physics' })).body.data;
  });

  test('create a grade', async () => {
    const res = await A.post('/api/grades', { gradeName: 'Grade 5' });
    expect(res.status).toBe(201);
    grade = res.body.data;
  });

  test('duplicate grade name gives 409', async () => {
    expect((await A.post('/api/grades', { gradeName: 'Grade 5' })).status).toBe(409);
  });

  test('empty grade name gives 400', async () => {
    expect((await A.post('/api/grades', { gradeName: '' })).status).toBe(400);
  });

  test('assign a teacher, a student and a subject', async () => {
    const t = await A.put(`/api/grades/${grade._id}/teachers`, { teachers: [teacher._id] });
    const s = await A.put(`/api/grades/${grade._id}/students`, { students: [student._id] });
    const sub = await A.put(`/api/grades/${grade._id}/subjects`, { subjects: [subject._id] });
    expect([t.status, s.status, sub.status]).toEqual([200, 200, 200]);

    const res = await A.get(`/api/grades/${grade._id}`);
    expect(res.body.data.teachers[0].name).toBe('Grade Teacher');
    expect(res.body.data.students[0].name).toBe('Grade Student');
    expect(res.body.data.subjects[0].name).toBe('Physics');
  });

  test('a student id in the teachers list gives 400', async () => {
    const res = await A.put(`/api/grades/${grade._id}/teachers`, { teachers: [student._id] });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/existing teacher/);
  });

  test('a non-array gives 400', async () => {
    const res = await A.put(`/api/grades/${grade._id}/students`, { students: 'abc' });
    expect(res.status).toBe(400);
  });

  test('an invalid id inside the list gives 400', async () => {
    const res = await A.put(`/api/grades/${grade._id}/subjects`, { subjects: ['123'] });
    expect(res.status).toBe(400);
  });

  test('the list is replaced, so an empty list clears it', async () => {
    await A.put(`/api/grades/${grade._id}/students`, { students: [] });
    const res = await A.get(`/api/grades/${grade._id}`);
    expect(res.body.data.students).toHaveLength(0);
  });

  test('a subject used by a grade cannot be deleted', async () => {
    const res = await A.delete(`/api/subjects/${subject._id}`);
    expect(res.status).toBe(409);
  });

  test('rename and delete a grade', async () => {
    const renamed = await A.put(`/api/grades/${grade._id}`, { gradeName: 'Grade 6' });
    expect(renamed.body.data.gradeName).toBe('Grade 6');
    expect((await A.delete(`/api/grades/${grade._id}`)).status).toBe(200);
  });
});