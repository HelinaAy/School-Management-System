import { useCallback, useEffect, useState } from 'react';
import {
  Avatar, AvatarGroup, Box, Button, Card, Chip, IconButton, InputAdornment, LinearProgress, Table,
  TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TextField, Tooltip, Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import SearchIcon from '@mui/icons-material/Search';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteIcon from '@mui/icons-material/Delete';
import GroupAddOutlinedIcon from '@mui/icons-material/GroupAddOutlined';
import ClassOutlinedIcon from '@mui/icons-material/ClassOutlined';
import api, { getErrorMessage } from '../../api/axios';
import { useNotify } from '../../context/NotifyContext';
import useDebounce from '../../hooks/useDebounce';
import { colorFor, initials } from '../../utils/format';
import PageHeader from '../../components/PageHeader';
import ConfirmDialog from '../../components/ConfirmDialog';
import GradeFormDialog from './GradeFormDialog';
import AssignDialog from './AssignDialog';

const PeopleCell = ({ people }) =>
  people?.length ? (
    <AvatarGroup
      max={4}
      sx={{
        justifyContent: 'flex-end', flexDirection: 'row',
        '& .MuiAvatar-root': { width: 30, height: 30, fontSize: 12, fontWeight: 700, borderColor: '#fff' },
      }}
    >
      {people.map((p) => (
        <Avatar key={p._id} title={p.name} sx={{ bgcolor: colorFor(p.name) }}>{initials(p.name)}</Avatar>
      ))}
    </AvatarGroup>
  ) : (
    <Typography variant="body2" color="text.disabled">None</Typography>
  );

export default function GradesPage() {
  const notify = useNotify();

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);
  const [loading, setLoading] = useState(true);

  const [formDialog, setFormDialog] = useState({ open: false, grade: null });
  const [assignGrade, setAssignGrade] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/grades', {
        params: { page: page + 1, limit: rowsPerPage, search: debouncedSearch || undefined },
      });
      setRows(res.data.data.items);
      setTotal(res.data.data.pagination.total);
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, debouncedSearch, notify]);

  useEffect(() => { load(); }, [load]);

  const handleSaved = (action) => {
    setFormDialog({ open: false, grade: null });
    notify(`Grade ${action} successfully`);
    load();
  };

  const handleAssigned = () => {
    setAssignGrade(null);
    notify('Assignments updated successfully');
    load();
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/grades/${toDelete._id}`);
      notify('Grade deleted');
      setToDelete(null);
      if (rows.length === 1 && page > 0) setPage(page - 1);
      else load();
    } catch (err) {
      // e.g. 409: grade has marks recorded
      notify(getErrorMessage(err), 'error');
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Grades"
        subtitle="Create grades, then assign teachers, students and subjects to them."
        action={
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setFormDialog({ open: true, grade: null })}>
            Add Grade
          </Button>
        }
      />

      <Card>
        <Box sx={{ p: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <TextField
            size="small"
            placeholder="Search grades"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            sx={{ width: { xs: '100%', sm: 360 } }}
            slotProps={{
              input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> },
            }}
          />
          <Chip label={`${total} ${total === 1 ? 'grade' : 'grades'}`} sx={{ bgcolor: '#eaf2ff', color: 'primary.main' }} />
        </Box>

        <Box sx={{ height: 3 }}>{loading && <LinearProgress />}</Box>

        <TableContainer>
          <Table sx={{ minWidth: 820 }}>
            <TableHead>
              <TableRow>
                <TableCell>Grade</TableCell>
                <TableCell>Teachers</TableCell>
                <TableCell>Students</TableCell>
                <TableCell>Subjects</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((g) => (
                <TableRow key={g._id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Box
                        sx={{
                          width: 40, height: 40, borderRadius: 3, display: 'grid', placeItems: 'center',
                          bgcolor: '#fef3c7', color: '#d97706',
                        }}
                      >
                        <ClassOutlinedIcon fontSize="small" />
                      </Box>
                      <Typography fontWeight={700}>{g.gradeName}</Typography>
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <PeopleCell people={g.teachers} />
                      {g.teachers?.length > 0 && <Typography variant="caption" color="text.secondary">{g.teachers.length}</Typography>}
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <PeopleCell people={g.students} />
                      {g.students?.length > 0 && <Typography variant="caption" color="text.secondary">{g.students.length}</Typography>}
                    </Box>
                  </TableCell>

                  <TableCell>
                    {g.subjects?.length ? (
                      <Box sx={{ display: 'flex', gap: 0.7, flexWrap: 'wrap' }}>
                        {g.subjects.slice(0, 2).map((s) => (
                          <Chip key={s._id} size="small" label={s.name} sx={{ bgcolor: '#dcfce7', color: '#047857' }} />
                        ))}
                        {g.subjects.length > 2 && (
                          <Chip size="small" label={`+${g.subjects.length - 2}`} sx={{ bgcolor: '#f1f5f9', color: 'text.secondary' }} />
                        )}
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.disabled">None</Typography>
                    )}
                  </TableCell>

                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <Tooltip title="Assign teachers, students & subjects">
                      <IconButton
                        onClick={() => setAssignGrade(g)}
                        sx={{ mr: 1, borderRadius: 2.5, bgcolor: '#dcfce7', color: '#059669', '&:hover': { bgcolor: '#bbf7d0' } }}
                      >
                        <GroupAddOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Rename">
                      <IconButton
                        onClick={() => setFormDialog({ open: true, grade: g })}
                        sx={{ mr: 1, borderRadius: 2.5, bgcolor: '#eaf2ff', color: 'primary.main', '&:hover': { bgcolor: '#d6e6ff' } }}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton
                        onClick={() => setToDelete(g)}
                        sx={{ borderRadius: 2.5, bgcolor: '#fef2f2', color: 'error.main', '&:hover': { bgcolor: '#fee2e2' } }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}

              {!loading && rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} sx={{ py: 9, textAlign: 'center', border: 0 }}>
                    <Box
                      sx={{
                        width: 72, height: 72, borderRadius: '50%', bgcolor: '#eaf2ff', color: 'primary.main',
                        display: 'grid', placeItems: 'center', mx: 'auto', mb: 2,
                      }}
                    >
                      <ClassOutlinedIcon sx={{ fontSize: 36 }} />
                    </Box>
                    <Typography variant="h6">No grades found</Typography>
                    <Typography color="text.secondary">
                      {debouncedSearch ? 'Try a different search.' : 'Click "Add Grade" to create the first one.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
          rowsPerPageOptions={[5, 10, 25]}
        />
      </Card>

      <GradeFormDialog
        open={formDialog.open}
        grade={formDialog.grade}
        onClose={() => setFormDialog({ open: false, grade: null })}
        onSaved={handleSaved}
      />

      <AssignDialog
        open={Boolean(assignGrade)}
        grade={assignGrade}
        onClose={() => setAssignGrade(null)}
        onSaved={handleAssigned}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete grade?"
        message={`"${toDelete?.gradeName || ''}" will be permanently removed. This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}