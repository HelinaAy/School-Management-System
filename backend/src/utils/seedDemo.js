require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const { Role, User, Subject, Grade, Mark } = require('../models');

const upsertUser = async (roleName, name, email, password) => {
  const role = await Role.findOne({ name: roleName });
  if (!role) throw new Error('Roles not found. Run "npm run seed" first.');
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 10),
      role: role._id,
    });
  }
  return user;
};

const upsertSubject = (name, description) =>
  Subject.findOneAndUpdate({ name }, { name, description }, { upsert: true, new: true, setDefaultsOnInsert: true });

async function seedDemo() {
  await connectDB();

  // Teachers (the demo teacher is created by "npm run seed")
  const demoTeacher = await upsertUser('teacher', 'Demo Teacher', 'teacher@school.com', 'Teacher@123');
  const abel = await upsertUser('teacher', 'Abel Tesfaye', 'abel@school.com', 'Teacher@123');

  // Students (the demo student is created by "npm run seed")
  const students = {
    demo: await upsertUser('student', 'Demo Student', 'student@school.com', 'Student@123'),
    sara: await upsertUser('student', 'Sara Bekele', 'sara@school.com', 'Student@123'),
    daniel: await upsertUser('student', 'Daniel Alemu', 'daniel@school.com', 'Student@123'),
    hana: await upsertUser('student', 'Hana Girma', 'hana@school.com', 'Student@123'),
    meron: await upsertUser('student', 'Meron Tadesse', 'meron@school.com', 'Student@123'),
    yonas: await upsertUser('student', 'Yonas Bekele', 'yonas@school.com', 'Student@123'),
    liya: await upsertUser('student', 'Liya Haile', 'liya@school.com', 'Student@123'),
  };

  // Subjects
  const math = await upsertSubject('Mathematics', 'Algebra, geometry and problem solving');
  const english = await upsertSubject('English', 'Reading, writing and grammar');
  const science = await upsertSubject('Science', 'Physics, chemistry and biology');
  const history = await upsertSubject('History', 'World and national history');

  // Grades with their teachers, students and subjects
  const upsertGrade = (gradeName, teachers, studentList, subjects) =>
    Grade.findOneAndUpdate(
      { gradeName },
      {
        gradeName,
        teachers: teachers.map((t) => t._id),
        students: studentList.map((s) => s._id),
        subjects: subjects.map((s) => s._id),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

  const grade5 = await upsertGrade(
    'Grade 5',
    [demoTeacher],
    [students.demo, students.sara, students.daniel, students.hana],
    [math, english, science]
  );
  const grade6 = await upsertGrade(
    'Grade 6',
    [abel],
    [students.meron, students.yonas, students.liya],
    [math, history]
  );

  // Marks (a few subjects are left ungraded on purpose)
  const marks = [
    // Grade 5, given by the demo teacher
    [grade5, demoTeacher, students.demo, math, 88],
    [grade5, demoTeacher, students.demo, english, 92], // Science not graded yet
    [grade5, demoTeacher, students.sara, math, 76],
    [grade5, demoTeacher, students.sara, english, 81],
    [grade5, demoTeacher, students.sara, science, 69],
    [grade5, demoTeacher, students.daniel, math, 93],
    [grade5, demoTeacher, students.daniel, english, 85],
    [grade5, demoTeacher, students.daniel, science, 90],
    [grade5, demoTeacher, students.hana, math, 58],
    [grade5, demoTeacher, students.hana, english, 64],
    [grade5, demoTeacher, students.hana, science, 47],
    // Grade 6, given by Abel (Liya has no marks yet)
    [grade6, abel, students.meron, math, 71],
    [grade6, abel, students.meron, history, 84],
    [grade6, abel, students.yonas, math, 95],
    [grade6, abel, students.yonas, history, 88],
  ];

  for (const [grade, teacher, student, subject, value] of marks) {
    await Mark.findOneAndUpdate(
      { student: student._id, subject: subject._id },
      { student: student._id, subject: subject._id, grade: grade._id, teacher: teacher._id, marks: value },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  console.log('Demo data ready: 2 teachers, 7 students, 4 subjects, 2 grades, 15 marks.');
}

seedDemo()
  .catch((err) => {
    console.error('Demo seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.connection.close());