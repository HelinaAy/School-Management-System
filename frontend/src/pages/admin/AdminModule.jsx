import { Route, Routes } from 'react-router-dom';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import ClassOutlinedIcon from '@mui/icons-material/ClassOutlined';
import AppLayout from '../../components/AppLayout';
import AdminDashboard from './AdminDashboard';
import UserManagement from './UserManagement';
import SubjectsPage from './SubjectsPage';
import GradesPage from './GradesPage';

const adminNav = [
  { label: 'Dashboard', to: '/admin', end: true, icon: <DashboardOutlinedIcon /> },
  { label: 'Teachers', to: '/admin/teachers', icon: <BadgeOutlinedIcon /> },
  { label: 'Students', to: '/admin/students', icon: <GroupsOutlinedIcon /> },
  { label: 'Subjects', to: '/admin/subjects', icon: <MenuBookOutlinedIcon /> },
  { label: 'Grades', to: '/admin/grades', icon: <ClassOutlinedIcon /> },
];

export default function AdminModule() {
  return (
    <Routes>
      <Route element={<AppLayout navItems={adminNav} />}>
        <Route index element={<AdminDashboard />} />
        <Route path="teachers" element={<UserManagement resource="teachers" singular="Teacher" plural="Teachers" />} />
        <Route path="students" element={<UserManagement resource="students" singular="Student" plural="Students" />} />
        <Route path="subjects" element={<SubjectsPage />} />
        <Route path="grades" element={<GradesPage />} />
      </Route>
    </Routes>
  );
}