import { Route, Routes } from 'react-router-dom';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import EditNoteRoundedIcon from '@mui/icons-material/EditNoteRounded';
import AppLayout from '../../components/AppLayout';
import TeacherDashboard from './TeacherDashboard';
import MyStudents from './MyStudents';
import MarksEntry from './MarksEntry';

const teacherNav = [
  { label: 'Dashboard', to: '/teacher', end: true, icon: <DashboardOutlinedIcon /> },
  { label: 'My Students', to: '/teacher/students', icon: <GroupsOutlinedIcon /> },
  { label: 'Enter Marks', to: '/teacher/marks', icon: <EditNoteRoundedIcon /> },
];

export default function TeacherModule() {
  return (
    <Routes>
      <Route element={<AppLayout navItems={teacherNav} />}>
        <Route index element={<TeacherDashboard />} />
        <Route path="students" element={<MyStudents />} />
        <Route path="marks" element={<MarksEntry />} />
      </Route>
    </Routes>
  );
}