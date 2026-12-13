import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Avatar, Box, Button, Card, Chip, CircularProgress, LinearProgress, MenuItem, Skeleton, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import EditNoteRoundedIcon from '@mui/icons-material/EditNoteRounded';
import api, { getErrorMessage } from '../../api/axios';
import { fetchAllTeacherMarks } from '../../api/marks';
import { useNotify } from '../../context/NotifyContext';
import { colorFor, initials } from '../../utils/format';
import { letterGrade, scoreTone } from '../../utils/marks';
import PageHeader from '../../components/PageHeader';

export default function MarksEntry() {
  const notify = useNotify();
  const [searchParams] = useSearchParams();

  const [grades, setGrades] = useState(null);
  const [gradeId, setGradeId] = useState(searchParams.get('gradeId') || '');
  const [subjectId, setSubjectId] = useState('');
  const [existing, setExisting] = useState({}); // studentId -> saved mark
  const [values, setValues] = useState({});     // studentId -> text in the input
  const [loadingMarks, setLoadingMarks] = useState(false);
  const [saving, setSaving] = useState(new Set());

  // 1. My grades
  useEffect(() => {
    api.get('/teacher/students')
      .then((res) => {
        const list = res.data.data;
        setGrades(list);
        setGradeId((cur) => (list.some((g) => g._id === cur) ? cur : list[0]?._id || ''));
      })
      .catch((err) => { notify(getErrorMessage(err), 'error'); setGrades([]); });
  }, [notify]);

  const grade = grades?.find((g) => g._id === gradeId);

  // 2. When the grade changes, pick a valid subject
  useEffect(() => {
    if (!grade) { setSubjectId(''); return; }
    setSubjectId((cur) => (grade.subjects.some((s) => s._id === cur) ? cur : grade.subjects[0]?._id || ''));
  }, [grade]);

  // 3. Load saved marks for this grade + subject
  useEffect(() => {
    if (!gradeId || !subjectId) { setExisting({}); setValues({}); return; }
    let cancelled = false;
    setLoadingMarks(true);
    fetchAllTeacherMarks({ gradeId, subjectId })
      .then((list) => {
        if (cancelled) return;
        const map = {};
        const vals = {};
        list.forEach((m) => { map[m.student._id] = m; vals[m.student._id] = String(m.marks); });
        setExisting(map);
        setValues(vals);
      })
      .catch((err) => !cancelled && notify(getErrorMessage(err), 'error'))
      .finally(() => !cancelled && setLoadingMarks(false));
    return () => { cancelled = true; };
  }, [gradeId, subjectId, notify]);

  const students = grade?.students || [];

  const parse = (id) => {
    const raw = values[id];
    if (raw === undefined || raw === '') return { state: 'empty' };
    const n = Number(raw);
    if (Number.isNaN(n) || n < 0 || n > 100) return { state: 'invalid' };
    return { state: 'ok', n };
  };

  const isDirty = (id) => {
    const p = parse(id);
    if (p.state !== 'ok') return false;
    const ex = existing[id];
    return !ex || ex.marks !== p.n;
  };

  const dirtyIds = students.filter((s) => isDirty(s._id)).map((s) => s._id);
  const gradedCount = students.filter((s) => existing[s._id]).length;
  const nameOf = (id) => students.find((s) => s._id === id)?.name || 'Student';

  const saveRows = async (ids) => {
    setSaving((prev) => new Set([...prev, ...ids]));

    const results = await Promise.allSettled(
      ids.map(async (id) => {
        const n = parse(id).n;
        const ex = existing[id];
        const res = ex
          ? await api.put(`/teacher/marks/${ex._id}`, { marks: n })
          : await api.post('/teacher/marks', { studentId: id, subjectId, gradeId, marks: n });
        return { id, mark: res.data.data };
      })
    );

    const updates = {};
    const failures = [];
    let ok = 0;
    results.forEach((r, i) => {
      if (r.status === 'fulfilled') { ok += 1; updates[r.value.id] = r.value.mark; }
      else failures.push(`${nameOf(ids[i])}: ${getErrorMessage(r.reason)}`);
    });

    setExisting((prev) => ({ ...prev, ...updates }));
    setSaving((prev) => { const next = new Set(prev); ids.forEach((id) => next.delete(id)); return next; });

    if (ok) notify(ok === 1 ? 'Marks saved' : `${ok} marks saved`);
    if (failures.length) notify(failures[0] + (failures.length > 1 ? ` (+${failures.length - 1} more)` : ''), 'error');
  };

  // ---------- render ----------
  if (grades === null) {
    return (<><PageHeader title="Enter Marks" /><Skeleton variant="rounded" height={300} sx={{ borderRadius: 5 }} /></>);
  }

  if (grades.length === 0) {
    return (
      <>
        <PageHeader title="Enter Marks" />
        <Card sx={{ py: 8, textAlign: 'center' }}>
          <Typography variant="h6">No classes assigned yet</Typography>
          <Typography color="text.secondary">Ask an administrator to assign you to a grade.</Typography>
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Enter Marks" subtitle="Choose a grade and subject, type the marks, then save." />

      <Card sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField select label="Grade" value={gradeId} onChange={(e) => setGradeId(e.target.value)} size="small" sx={{ minWidth: 190 }}>
            {grades.map((g) => <MenuItem key={g._id} value={g._id}>{g.gradeName}</MenuItem>)}
          </TextField>

          <TextField
            select label="Subject" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}
            size="small" sx={{ minWidth: 220 }} disabled={!grade || grade.subjects.length === 0}
          >
            {(grade?.subjects || []).map((s) => <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>)}
          </TextField>

          <Box sx={{ flexGrow: 1 }} />

          {subjectId && (
            <Chip label={`${gradedCount} of ${students.length} graded`} sx={{ bgcolor: '#eaf2ff', color: 'primary.main' }} />
          )}
          <Button
            variant="contained"
            startIcon={<SaveOutlinedIcon />}
            disabled={dirtyIds.length === 0 || saving.size > 0}
            onClick={() => saveRows(dirtyIds)}
          >
            Save all{dirtyIds.length ? ` (${dirtyIds.length})` : ''}
          </Button>
        </Box>
      </Card>

      {grade && grade.subjects.length === 0 && (
        <Card sx={{ py: 7, textAlign: 'center' }}>
          <Typography variant="h6">This grade has no subjects</Typography>
          <Typography color="text.secondary">Ask an administrator to add subjects to {grade.gradeName}.</Typography>
        </Card>
      )}

      {grade && grade.subjects.length > 0 && (
        <Card>
          <Box sx={{ height: 3 }}>{loadingMarks && <LinearProgress />}</Box>
          <TableContainer>
            <Table sx={{ minWidth: 640 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Student</TableCell>
                  <TableCell>Saved</TableCell>
                  <TableCell>Marks (0 to 100)</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {students.map((s) => {
                  const ex = existing[s._id];
                  const p = parse(s._id);
                  const tone = ex ? scoreTone(ex.marks) : null;
                  const busy = saving.has(s._id);
                  return (
                    <TableRow key={s._id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar sx={{ bgcolor: colorFor(s.name), width: 40, height: 40, fontSize: 14, fontWeight: 700 }}>{initials(s.name)}</Avatar>
                          <Box>
                            <Typography fontWeight={700}>{s.name}</Typography>
                            <Typography variant="caption" color="text.secondary">{s.email}</Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        {ex ? (
                          <Chip size="small" label={`${ex.marks} · ${letterGrade(ex.marks)}`} sx={{ bgcolor: tone.bg, color: tone.color }} />
                        ) : (
                          <Chip size="small" label="Not graded" sx={{ bgcolor: '#f1f5f9', color: 'text.secondary' }} />
                        )}
                      </TableCell>
                      <TableCell>
                        <TextField
                          type="number"
                          size="small"
                          placeholder="—"
                          value={values[s._id] ?? ''}
                          disabled={busy}
                          onChange={(e) => setValues((prev) => ({ ...prev, [s._id]: e.target.value }))}
                          onKeyDown={(e) => { if (e.key === 'Enter' && isDirty(s._id)) saveRows([s._id]); }}
                          error={p.state === 'invalid'}
                          helperText={p.state === 'invalid' ? 'Enter 0 to 100' : ' '}
                          sx={{ width: 140 }}
                          slotProps={{ htmlInput: { min: 0, max: 100, step: 0.5 } }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Button
                          size="small"
                          variant={isDirty(s._id) ? 'contained' : 'outlined'}
                          disabled={!isDirty(s._id) || busy}
                          onClick={() => saveRows([s._id])}
                          startIcon={busy ? <CircularProgress size={16} color="inherit" /> : <EditNoteRoundedIcon />}
                        >
                          {ex ? 'Update' : 'Save'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {students.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} sx={{ py: 6, textAlign: 'center', border: 0, color: 'text.secondary' }}>
                      There are no students in this grade yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}
    </>
  );
}