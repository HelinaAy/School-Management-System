import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Card, Chip, Skeleton, Typography } from '@mui/material';
import ClassOutlinedIcon from '@mui/icons-material/ClassOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import GradingOutlinedIcon from '@mui/icons-material/GradingOutlined';
import EditNoteRoundedIcon from '@mui/icons-material/EditNoteRounded';
import api, { getErrorMessage } from '../../api/axios';
import { useNotify } from '../../context/NotifyContext';
import WelcomeBanner from '../../components/WelcomeBanner';
import StatTile from '../../components/StatTile';

export default function TeacherDashboard() {
  const notify = useNotify();
  const [grades, setGrades] = useState(null);
  const [marksTotal, setMarksTotal] = useState(undefined);

  useEffect(() => {
    Promise.all([api.get('/teacher/students'), api.get('/teacher/marks', { params: { limit: 1 } })])
      .then(([g, m]) => {
        setGrades(g.data.data);
        setMarksTotal(m.data.data.pagination.total);
      })
      .catch((err) => {
        notify(getErrorMessage(err), 'error');
        setGrades([]);
        setMarksTotal(0);
      });
  }, [notify]);

  const studentIds = new Set();
  const subjectIds = new Set();
  (grades || []).forEach((g) => {
    g.students.forEach((s) => studentIds.add(s._id));
    g.subjects.forEach((s) => subjectIds.add(s._id));
  });

  const ready = grades !== null;
  const tiles = [
    { label: 'My grades', value: ready ? grades.length : undefined, icon: <ClassOutlinedIcon />, gradient: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', glow: 'rgba(37,99,235,0.35)' },
    { label: 'My students', value: ready ? studentIds.size : undefined, icon: <GroupsOutlinedIcon />, gradient: 'linear-gradient(135deg, #22d3ee, #0891b2)', glow: 'rgba(8,145,178,0.35)' },
    { label: 'Subjects', value: ready ? subjectIds.size : undefined, icon: <MenuBookOutlinedIcon />, gradient: 'linear-gradient(135deg, #34d399, #059669)', glow: 'rgba(5,150,105,0.35)' },
    { label: 'Marks recorded', value: marksTotal, icon: <GradingOutlinedIcon />, gradient: 'linear-gradient(135deg, #fbbf24, #f59e0b)', glow: 'rgba(245,158,11,0.4)' },
  ];

  return (
    <>
      <WelcomeBanner subtitle="Manage your classes and record student marks." />

      <Box sx={{ display: 'grid', gap: 3, mb: 3.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' } }}>
        {tiles.map((t) => <StatTile key={t.label} {...t} />)}
      </Box>

      <Typography variant="h6" sx={{ mb: 2 }}>My classes</Typography>

      {!ready && <Skeleton variant="rounded" height={120} sx={{ borderRadius: 5 }} />}

      {ready && grades.length === 0 && (
        <Card sx={{ py: 7, textAlign: 'center' }}>
          <Box sx={{ width: 72, height: 72, borderRadius: '50%', bgcolor: '#eaf2ff', color: 'primary.main', display: 'grid', placeItems: 'center', mx: 'auto', mb: 2 }}>
            <ClassOutlinedIcon sx={{ fontSize: 36 }} />
          </Box>
          <Typography variant="h6">No classes assigned yet</Typography>
          <Typography color="text.secondary">Ask an administrator to assign you to a grade.</Typography>
        </Card>
      )}

      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)' } }}>
        {(grades || []).map((g) => (
          <Card key={g._id} sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Box>
                <Typography variant="h6">{g.gradeName}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {g.students.length} {g.students.length === 1 ? 'student' : 'students'}
                </Typography>
              </Box>
              <Button
                component={RouterLink}
                to={`/teacher/marks?gradeId=${g._id}`}
                variant="contained"
                size="small"
                startIcon={<EditNoteRoundedIcon />}
              >
                Enter marks
              </Button>
            </Box>
            <Box sx={{ display: 'flex', gap: 0.8, flexWrap: 'wrap' }}>
              {g.subjects.length === 0 && <Typography variant="body2" color="text.disabled">No subjects assigned</Typography>}
              {g.subjects.map((s) => (
                <Chip key={s._id} size="small" label={s.name} sx={{ bgcolor: '#dcfce7', color: '#047857' }} />
              ))}
            </Box>
          </Card>
        ))}
      </Box>
    </>
  );
}