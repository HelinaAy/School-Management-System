import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Avatar, Box, Button, Card, Chip, Dialog, DialogActions, DialogContent, DialogTitle, IconButton,
  InputAdornment, LinearProgress, Skeleton, Tab, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Tabs, TextField, Tooltip, Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import EditNoteRoundedIcon from '@mui/icons-material/EditNoteRounded';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import api, { getErrorMessage } from '../../api/axios';
import { fetchAllTeacherMarks } from '../../api/marks';
import { useNotify } from '../../context/NotifyContext';
import { colorFor, initials } from '../../utils/format';
import { average, letterGrade, scoreTone } from '../../utils/marks';
import PageHeader from '../../components/PageHeader';

function ScoreChip({ score }) {
  if (score === null || score === undefined) return <Typography variant="body2" color="text.disabled">—</Typography>;
  const t = scoreTone(score);
  return <Chip size="small" label={`${score} · ${letterGrade(score)}`} sx={{ bgcolor: t.bg, color: t.color }} />;
}

export default function MyStudents() {
  const notify = useNotify();
  const [grades, setGrades] = useState(null);
  const [tab, setTab] = useState(0);
  const [marks, setMarks] = useState([]);
  const [loadingMarks, setLoadingMarks] = useState(false);
  const [search, setSearch] = useState('');
  const [viewing, setViewing] = useState(null);

  useEffect(() => {
    api.get('/teacher/students')
      .then((res) => setGrades(res.data.data))
      .catch((err) => { notify(getErrorMessage(err), 'error'); setGrades([]); });
  }, [notify]);

  const grade = grades?.[tab];
  const gradeId = grade?._id;

  useEffect(() => {
    if (!gradeId) return;
    let cancelled = false;
    setLoadingMarks(true);
    fetchAllTeacherMarks({ gradeId })
      .then((list) => !cancelled && setMarks(list))
      .catch((err) => !cancelled && notify(getErrorMessage(err), 'error'))
      .finally(() => !cancelled && setLoadingMarks(false));
    return () => { cancelled = true; };
  }, [gradeId, notify]);

  if (grades === null) {
    return (<><PageHeader title="My Students" /><Skeleton variant="rounded" height={260} sx={{ borderRadius: 5 }} /></>);
  }

  if (grades.length === 0) {
    return (
      <>
        <PageHeader title="My Students" />
        <Card sx={{ py: 8, textAlign: 'center' }}>
          <Box sx={{ width: 72, height: 72, borderRadius: '50%', bgcolor: '#eaf2ff', color: 'primary.main', display: 'grid', placeItems: 'center', mx: 'auto', mb: 2 }}>
            <GroupsOutlinedIcon sx={{ fontSize: 36 }} />
          </Box>
          <Typography variant="h6">No students yet</Typography>
          <Typography color="text.secondary">Ask an administrator to assign you to a grade.</Typography>
        </Card>
      </>
    );
  }

  const subjectCount = grade.subjects.length;
  const students = grade.students.filter((s) =>
    `${s.name} ${s.email}`.toLowerCase().includes(search.trim().toLowerCase())
  );
  const marksOf = (studentId) => marks.filter((m) => m.student._id === studentId);

  return (
    <>
      <PageHeader
        title="My Students"
        subtitle="See your students and how they are doing."
        action={
          <Button component={RouterLink} to={`/teacher/marks?gradeId=${grade._id}`} variant="contained" startIcon={<EditNoteRoundedIcon />}>
            Enter marks
          </Button>
        }
      />

      <Card>
        <Tabs
          value={tab}
          onChange={(_, v) => { setTab(v); setSearch(''); setMarks([]); }}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ px: 2, pt: 1, borderBottom: '1px solid #eef2fb' }}
        >
          {grades.map((g) => <Tab key={g._id} label={g.gradeName} sx={{ fontWeight: 700 }} />)}
        </Tabs>

        <Box sx={{ p: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <TextField
            size="small"
            placeholder="Search students"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ width: { xs: '100%', sm: 360 } }}
            slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> } }}
          />
          <Chip label={`${grade.students.length} students · ${subjectCount} subjects`} sx={{ bgcolor: '#eaf2ff', color: 'primary.main' }} />
        </Box>

        <Box sx={{ height: 3 }}>{loadingMarks && <LinearProgress />}</Box>

        <TableContainer>
          <Table sx={{ minWidth: 640 }}>
            <TableHead>
              <TableRow>
                <TableCell>Student</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Subjects graded</TableCell>
                <TableCell>Average</TableCell>
                <TableCell align="right">Details</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {students.map((s) => {
                const list = marksOf(s._id);
                return (
                  <TableRow key={s._id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar sx={{ bgcolor: colorFor(s.name), width: 40, height: 40, fontSize: 14, fontWeight: 700 }}>{initials(s.name)}</Avatar>
                        <Typography fontWeight={700}>{s.name}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ color: 'text.secondary' }}>{s.email}</TableCell>
                    <TableCell>{list.length} / {subjectCount}</TableCell>
                    <TableCell><ScoreChip score={average(list.map((m) => m.marks))} /></TableCell>
                    <TableCell align="right">
                      <Tooltip title="View marks">
                        <IconButton
                          onClick={() => setViewing(s)}
                          sx={{ borderRadius: 2.5, bgcolor: '#eaf2ff', color: 'primary.main', '&:hover': { bgcolor: '#d6e6ff' } }}
                        >
                          <VisibilityOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })}
              {students.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} sx={{ py: 6, textAlign: 'center', border: 0, color: 'text.secondary' }}>
                    {grade.students.length === 0 ? 'No students in this grade yet.' : 'No students match your search.'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Marks of one student */}
      <Dialog open={Boolean(viewing)} onClose={() => setViewing(null)} maxWidth="xs" fullWidth>
        <DialogTitle>
          <Typography variant="h6">{viewing?.name}</Typography>
          <Typography variant="body2" color="text.secondary" fontWeight={400}>{grade.gradeName}</Typography>
        </DialogTitle>
        <DialogContent>
          {viewing && grade.subjects.length === 0 && (
            <Typography color="text.secondary">No subjects in this grade.</Typography>
          )}
          {viewing && grade.subjects.map((sub) => {
            const m = marksOf(viewing._id).find((x) => x.subject._id === sub._id);
            return (
              <Box key={sub._id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1.3, borderBottom: '1px solid #f0f4fc' }}>
                <Typography fontWeight={600}>{sub.name}</Typography>
                {m ? <ScoreChip score={m.marks} /> : <Chip size="small" label="Not graded" sx={{ bgcolor: '#f1f5f9', color: 'text.secondary' }} />}
              </Box>
            );
          })}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setViewing(null)} color="inherit">Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}