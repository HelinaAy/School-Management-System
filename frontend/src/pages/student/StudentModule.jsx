import { Route, Routes } from 'react-router-dom';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import AppLayout from '../../components/AppLayout';
import StudentDashboard from './StudentDashboard';

const studentNav = [{ label: 'My Results', to: '/student', end: true, icon: <SchoolOutlinedIcon /> }];

export default function StudentModule() {
  return (
    <Routes>
      <Route element={<AppLayout navItems={studentNav} />}>
        <Route index element={<StudentDashboard />} />
      </Route>
    </Routes>
  );
}