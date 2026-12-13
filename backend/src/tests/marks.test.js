const { connect, disconnect, resetDb, makeUser, authed } = require('./helpers');

let admin, teacherA, teacherB, s1, s2, math, english, grade, A, TA, TB, S1, S2;
let mark;


beforeAll(async () => {
  console.log('MARKS TEST: starting connection');
  await connect();
  console.log('MARKS TEST: connection and indexes ready');

  await resetDb();
  console.log('MARKS TEST: database reset');

  admin = await makeUser('admin');
  console.log('MARKS TEST: admin created and logged in');

  teacherA = await makeUser('teacher', { name: 'Teacher A' });
  console.log('MARKS TEST: teacher A created and logged in');

  teacherB = await makeUser('teacher', { name: 'Teacher B' });
  console.log('MARKS TEST: teacher B created and logged in');

  s1 = await makeUser('student', { name: 'Student One' });
  console.log('MARKS TEST: student one created and logged in');

  s2 = await makeUser('student', { name: 'Student Two' });
  console.log('MARKS TEST: student two created and logged in');

  A = authed(admin.token);
  TA = authed(teacherA.token);
  TB = authed(teacherB.token);
  S1 = authed(s1.token);
  S2 = authed(s2.token);

  math = (await A.post('/api/subjects', { name: 'Mathematics' })).body.data;
  console.log('MARKS TEST: mathematics created');

  english = (await A.post('/api/subjects', { name: 'English' })).body.data;
  console.log('MARKS TEST: English created');

  grade = (await A.post('/api/grades', { gradeName: 'Grade 5' })).body.data;
  console.log('MARKS TEST: grade created');

  await A.put(`/api/grades/${grade._id}/teachers`, {
    teachers: [teacherA.user.id],
  });
  console.log('MARKS TEST: teacher assigned');

  await A.put(`/api/grades/${grade._id}/students`, {
    students: [s1.user.id],
  });
  console.log('MARKS TEST: student assigned');

  await A.put(`/api/grades/${grade._id}/subjects`, {
    subjects: [math._id],
  });
  console.log('MARKS TEST: subject assigned');

    console.log('MARKS TEST: setup complete');
}, 60000);


afterAll(disconnect);

const markBody = (over = {}) => ({
  studentId: s1.user.id, subjectId: math._id, gradeId: grade._id, marks: 85, ...over,
});

describe('Teacher creates marks (tests run in order)', () => {
  test('teacher of the grade can give marks', async () => {
    const res = await TA.post('/api/teacher/marks', markBody());
    expect(res.status).toBe(201);
    expect(res.body.data.marks).toBe(85);
    mark = res.body.data;
  });

  test('the same student and subject again gives 409', async () => {
    expect((await TA.post('/api/teacher/marks', markBody())).status).toBe(409);
  });

  test.each([150, -5, 'abc'])('marks value %p gives 400', async (value) => {
    const res = await TA.post('/api/teacher/marks', markBody({ marks: value }));
    expect(res.status).toBe(400);
  });

  test('a teacher who does not teach the grade gets 403', async () => {
    const res = await TB.post('/api/teacher/marks', markBody({ marks: 50 }));
    expect(res.status).toBe(403);
  });

  test('a student who is not in the grade gets 400', async () => {
    const res = await TA.post('/api/teacher/marks', markBody({ studentId: s2.user.id }));
    expect(res.status).toBe(400);
  });

  test('a subject that is not taught in the grade gets 400', async () => {
    const res = await TA.post('/api/teacher/marks', markBody({ subjectId: english._id }));
    expect(res.status).toBe(400);
  });

  test('missing fields give 400', async () => {
    const res = await TA.post('/api/teacher/marks', { marks: 50 });
    expect(res.status).toBe(400);
  });
});

describe('Teacher updates and views marks', () => {
  test('teacher can update marks', async () => {
    const res = await TA.put(`/api/teacher/marks/${mark._id}`, { marks: 90 });
    expect(res.status).toBe(200);
    expect(res.body.data.marks).toBe(90);
  });

  test('updating with an invalid value gives 400', async () => {
    expect((await TA.put(`/api/teacher/marks/${mark._id}`, { marks: 101 })).status).toBe(400);
  });

  test('another teacher cannot update these marks', async () => {
    expect((await TB.put(`/api/teacher/marks/${mark._id}`, { marks: 10 })).status).toBe(403);
  });

  test('updating a mark that does not exist gives 404', async () => {
    const res = await TA.put('/api/teacher/marks/64b000000000000000000000', { marks: 50 });
    expect(res.status).toBe(404);
  });

  test('teacher A sees the marks of their grade', async () => {
    const res = await TA.get('/api/teacher/marks');
    expect(res.body.data.pagination.total).toBe(1);
    expect(res.body.data.items[0].student.name).toBe('Student One');
  });

  test('teacher B sees no marks', async () => {
    const res = await TB.get('/api/teacher/marks');
    expect(res.body.data.pagination.total).toBe(0);
  });

  test('teacher B cannot filter by a grade they do not teach', async () => {
    const res = await TB.get(`/api/teacher/marks?gradeId=${grade._id}`);
    expect(res.status).toBe(403);
  });

  test('teacher A sees their grade with its students and subjects', async () => {
    const res = await TA.get('/api/teacher/students');
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].students[0].name).toBe('Student One');
    expect(res.body.data[0].subjects[0].name).toBe('Mathematics');
  });

  test('teacher B sees an empty list', async () => {
    const res = await TB.get('/api/teacher/students');
    expect(res.body.data).toEqual([]);
  });
});

describe('Student views marks', () => {
  test('student sees only their own marks with a summary', async () => {
    const res = await S1.get('/api/student/marks');
    expect(res.status).toBe(200);
    expect(res.body.data.marks).toHaveLength(1);
    expect(res.body.data.marks[0].marks).toBe(90);
    expect(res.body.data.summary).toMatchObject({ enrolledSubjects: 1, gradedSubjects: 1, average: 90 });
    expect(res.body.data.notYetGraded).toHaveLength(0);
  });

  test('a student in no grade sees nothing', async () => {
    const res = await S2.get('/api/student/marks');
    expect(res.status).toBe(200);
    expect(res.body.data.marks).toEqual([]);
    expect(res.body.data.summary.enrolledSubjects).toBe(0);
    expect(res.body.data.summary.average).toBeNull();
  });

  test('a student id in the URL is ignored (no peeking at others)', async () => {
    const res = await S2.get(`/api/student/marks?studentId=${s1.user.id}`);
    expect(res.body.data.marks).toEqual([]);
  });

  test('only ENROLLED subjects are shown', async () => {
    // Replace Mathematics with English in the grade: the stored Maths mark must be hidden
    await A.put(`/api/grades/${grade._id}/subjects`, { subjects: [english._id] });
    const hidden = await S1.get('/api/student/marks');
    expect(hidden.body.data.marks).toHaveLength(0);
    expect(hidden.body.data.summary.enrolledSubjects).toBe(1);
    expect(hidden.body.data.notYetGraded[0].name).toBe('English');

    // Put Mathematics back: the mark is visible again
    await A.put(`/api/grades/${grade._id}/subjects`, { subjects: [math._id, english._id] });
    const visible = await S1.get('/api/student/marks');
    expect(visible.body.data.marks).toHaveLength(1);
    expect(visible.body.data.notYetGraded[0].name).toBe('English');
  });
});

describe('Data integrity', () => {
  test('a grade with marks cannot be deleted', async () => {
    expect((await A.delete(`/api/grades/${grade._id}`)).status).toBe(409);
  });

  test('a subject with marks cannot be deleted', async () => {
    expect((await A.delete(`/api/subjects/${math._id}`)).status).toBe(409);
  });

  test('a teacher who gave marks cannot be deleted', async () => {
    expect((await A.delete(`/api/teachers/${teacherA.user.id}`)).status).toBe(409);
  });

  test('deleting a student also removes their marks', async () => {
    expect((await A.delete(`/api/students/${s1.user.id}`)).status).toBe(200);
    const res = await TA.get('/api/teacher/marks');
    expect(res.body.data.pagination.total).toBe(0);
  });

  test('after that, the teacher and grade can be deleted', async () => {
    expect((await A.delete(`/api/teachers/${teacherA.user.id}`)).status).toBe(200);
    expect((await A.delete(`/api/grades/${grade._id}`)).status).toBe(200);
  });
});