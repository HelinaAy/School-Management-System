# EduManage: School Management System

A full-stack school management system with **role-based access control (RBAC)** for three roles: **Admin, Teacher and Student**.

**Live demo:** [https://school-management-xxxx.vercel.app](https://tubular-crepe-bcf992.netlify.app/)

> The API runs on a free plan and sleeps when idle. The first request after a pause can take about a minute.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@school.com | YOUR-ADMIN-PASSWORD |
| Teacher | teacher@school.com | Teacher@123 |
| Student | student@school.com | Student@123 |

## Features

**Admin**
- Add, edit and delete teachers, students, subjects and grades
- Assign teachers, students and subjects to grades
- Dashboard with live totals and recent additions
- Search and pagination on every list

**Teacher**
- See only the grades and students assigned to them
- Record and update marks for each student and subject (gradebook view)
- View each student's marks and average

**Student**
- View marks, average and letter grade
- Only subjects of their own grade are shown; subjects not yet graded are listed separately

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, Material UI, React Hook Form, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Authentication | JWT, bcrypt password hashing |
| Validation | express-validator (API), React Hook Form (forms) |
| Testing | Jest and Supertest (API), Cypress (end to end) |
| Hosting | MongoDB Atlas, Render, Vercel |

## How access control works

Access is enforced in **three layers**:

1. **Authentication:** every protected request needs a valid JWT (`authenticate` middleware).
2. **Permissions:** each role holds a list of permissions in the `roles` collection, and `authorize('permission')` checks it on every route.
3. **Ownership:** inside a permitted action, the data is still limited. A teacher can only mark students of a grade they teach, and a student's marks are always loaded using the id in their token, never an id from the request.

The React app also has route guards (`ProtectedRoute`) so users only see screens for their role, but the real security is on the server.

| Permission | Admin | Teacher | Student |
|---|:---:|:---:|:---:|
| users:manage, subjects:manage, grades:manage, grades:assign | yes | | |
| students:read, marks:read, marks:create, marks:update | yes | yes | |
| marks:read-own | | | yes |

## Database collections

| Collection | Purpose |
|---|---|
| `users` | name, email, hashed password, role |
| `roles` | admin, teacher, student, with their permissions |
| `subjects` | name, description |
| `grades` | grade name, teachers[], students[], subjects[] |
| `marks` | student, subject, grade, teacher, marks (0 to 100), unique per student and subject |

## API overview

All routes start with `/api`. Everything except login needs `Authorization: Bearer <token>`.

| Method | Route | Role | Purpose |
|---|---|---|---|
| POST | `/auth/login` | public | Log in, returns a JWT |
| GET | `/auth/me` | any | Current user |
| GET, POST | `/teachers`, `/students`, `/subjects`, `/grades` | admin | List (search and pagination) or create |
| GET, PUT, DELETE | `/teachers/:id`, `/students/:id`, `/subjects/:id`, `/grades/:id` | admin | Read, update or delete one |
| PUT | `/grades/:id/teachers`, `/grades/:id/students`, `/grades/:id/subjects` | admin | Replace the assigned list |
| GET | `/teacher/students` | teacher | My grades with students and subjects |
| GET, POST | `/teacher/marks` | teacher | List or create marks |
| PUT | `/teacher/marks/:id` | teacher | Update marks |
| GET | `/student/marks` | student | My marks, summary and ungraded subjects |

## Run it locally

**Requirements:** Node.js 18 or newer, and MongoDB (local, or a free Atlas cluster).

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env        # then edit MONGO_URI and JWT_SECRET
npm run seed                # creates roles, permissions, admin and demo users
npm run seed:demo           # optional: sample teachers, students, grades and marks
npm run dev                 # http://localhost:5000/api/health

# 2. Frontend (new terminal)
cd frontend
npm install
cp .env.example .env
npm run dev                 # http://localhost:5173
```

On Windows PowerShell, use `copy .env.example .env` instead of `cp`.

## Environment variables

**backend/.env**

| Variable | Description |
|---|---|
| `PORT` | Server port (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `MONGO_URI_TEST` | Separate database for tests (name must end with `_test`) |
| `JWT_SECRET` | Long random secret used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime, for example `1d` |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Default admin created by the seed |
| `CLIENT_URL` | Allowed website address(es) for CORS, comma separated |

**frontend/.env**

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API address, for example `http://localhost:5000/api` |

## Tests

```bash
# Backend: API, validation and role-restriction tests
cd backend
npm test

# Frontend: end-to-end tests (backend and frontend must be running)
cd frontend
npm run cypress:run
```

What is covered:

- Login success and failure, token expiry, deleted users
- Every role blocked from the other roles' endpoints (401 and 403)
- CRUD and validation for teachers, students, subjects and grades
- Teacher can only mark students in their own grades
- Student sees only their own marks, and only for enrolled subjects
- Safe deletes (items in use cannot be removed)
- Browser tests: login, role redirects, and the full flow (admin creates a student, teacher records marks, student sees them)

## Project structure

```
backend/
  src/
    config/        database connection
    models/        Mongoose schemas
    controllers/   request handling
    routes/        URL definitions and validation rules
    middleware/    authenticate, authorize, validation, error handling
    utils/         permissions map, pagination, seed scripts
    tests/         Jest and Supertest tests
frontend/
  src/
    api/           Axios instance and API helpers
    context/       Auth and notification state
    routes/        ProtectedRoute (role guard)
    components/    layout, dialogs and shared widgets
    pages/         admin/, teacher/ and student/ modules (lazy loaded)
  cypress/         end-to-end tests
```

## Deployment

- **Database:** MongoDB Atlas (free cluster)
- **Backend:** Render web service, root directory `backend`, start command `npm start`
- **Frontend:** Vercel, root directory `frontend`, with `VITE_API_URL` pointing to the API
- `CLIENT_URL` on the backend must match the frontend address exactly
