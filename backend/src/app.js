const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
// CLIENT_URL can hold several addresses separated by commas
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''));

app.use(
  cors({
    origin: (origin, callback) => {
      // No Origin header = Postman, curl, health checks: allow
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(null, false); // browser will block anything else
    },
  })
);
app.use(express.json());
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', require('./routes/auth.routes'));
const makeUserRoutes = require('./routes/user.routes');
app.use('/api/teachers', makeUserRoutes('teacher'));
app.use('/api/students', makeUserRoutes('student'));
app.use('/api/subjects', require('./routes/subject.routes'));
app.use('/api/grades', require('./routes/grade.routes'));
app.use('/api/teacher', require('./routes/teacher.routes'));
app.use('/api/student', require('./routes/student.routes'));

// Must stay LAST
app.use(notFound);
app.use(errorHandler);

module.exports = app;