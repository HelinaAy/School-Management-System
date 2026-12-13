import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import Login from './pages/Login';
import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';
import { homeFor } from './utils/roles';

// One lazy-loaded module per role
const AdminModule = lazy(() => import('./pages/admin/AdminModule'));
const TeacherModule = lazy(() => import('./pages/teacher/TeacherModule'));
const StudentModule = lazy(() => import('./pages/student/StudentModule'));

const Loader = (
  <Box sx={{ display: 'grid', placeItems: 'center', height: '100vh' }}>
    <CircularProgress />
  </Box>
);

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return Loader;
  return <Navigate to={user ? homeFor(user.role) : '/login'} replace />;
}

export default function App() {
  return (
    <Suspense fallback={Loader}>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin/*" element={<AdminModule />} />
        </Route>
        <Route element={<ProtectedRoute allowedRoles={['teacher']} />}>
          <Route path="/teacher/*" element={<TeacherModule />} />
        </Route>
        <Route element={<ProtectedRoute allowedRoles={['student']} />}>
          <Route path="/student/*" element={<StudentModule />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}