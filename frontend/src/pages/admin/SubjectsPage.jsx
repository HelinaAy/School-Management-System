import { useCallback, useEffect, useState } from 'react';
import {
  Box, Button, Card, Chip, IconButton, InputAdornment, LinearProgress, Table, TableBody, TableCell,
  TableContainer, TableHead, TablePagination, TableRow, TextField, Tooltip, Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import SearchIcon from '@mui/icons-material/Search';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteIcon from '@mui/icons-material/Delete';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import api, { getErrorMessage } from '../../api/axios';
import { useNotify } from '../../context/NotifyContext';
import useDebounce from '../../hooks/useDebounce';
import { colorFor, formatDate } from '../../utils/format';
import PageHeader from '../../components/PageHeader';
import ConfirmDialog from '../../components/ConfirmDialog';
import SubjectFormDialog from './SubjectFormDialog';

export default function SubjectsPage() {
  const notify = useNotify();

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);
  const [loading, setLoading] = useState(true);

  const [dialog, setDialog] = useState({ open: false, subject: null });
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/subjects', {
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
    setDialog({ open: false, subject: null });
    notify(`Subject ${action} successfully`);
    load();
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/subjects/${toDelete._id}`);
      notify('Subject deleted');
      setToDelete(null);
      if (rows.length === 1 && page > 0) setPage(page - 1);
      else load();
    } catch (err) {
      // e.g. 409: subject is used by a grade or has marks
      notify(getErrorMessage(err), 'error');
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Subjects"
        subtitle="Create the subjects taught at your school."
        action={
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setDialog({ open: true, subject: null })}>
            Add Subject
          </Button>
        }
      />

      <Card>
        <Box sx={{ p: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <TextField
            size="small"
            placeholder="Search subjects"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            sx={{ width: { xs: '100%', sm: 360 } }}
            slotProps={{
              input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> },
            }}
          />
          <Chip label={`${total} ${total === 1 ? 'subject' : 'subjects'}`} sx={{ bgcolor: '#eaf2ff', color: 'primary.main' }} />
        </Box>

        <Box sx={{ height: 3 }}>{loading && <LinearProgress />}</Box>

        <TableContainer>
          <Table sx={{ minWidth: 640 }}>
            <TableHead>
              <TableRow>
                <TableCell>Subject</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Created</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((s) => (
                <TableRow key={s._id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Box
                        sx={{
                          width: 40, height: 40, borderRadius: 3, display: 'grid', placeItems: 'center',
                          bgcolor: `${colorFor(s.name)}22`, color: colorFor(s.name),
                        }}
                      >
                        <MenuBookOutlinedIcon fontSize="small" />
                      </Box>
                      <Typography fontWeight={700}>{s.name}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ color: 'text.secondary', maxWidth: 360 }}>
                    <Typography noWrap variant="body2">{s.description || '—'}</Typography>
                  </TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>{formatDate(s.createdAt)}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit">
                      <IconButton
                        onClick={() => setDialog({ open: true, subject: s })}
                        sx={{ mr: 1, borderRadius: 2.5, bgcolor: '#eaf2ff', color: 'primary.main', '&:hover': { bgcolor: '#d6e6ff' } }}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton
                        onClick={() => setToDelete(s)}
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
                  <TableCell colSpan={4} sx={{ py: 9, textAlign: 'center', border: 0 }}>
                    <Box
                      sx={{
                        width: 72, height: 72, borderRadius: '50%', bgcolor: '#eaf2ff', color: 'primary.main',
                        display: 'grid', placeItems: 'center', mx: 'auto', mb: 2,
                      }}
                    >
                      <MenuBookOutlinedIcon sx={{ fontSize: 36 }} />
                    </Box>
                    <Typography variant="h6">No subjects found</Typography>
                    <Typography color="text.secondary">
                      {debouncedSearch ? 'Try a different search.' : 'Click "Add Subject" to create the first one.'}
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

      <SubjectFormDialog
        open={dialog.open}
        subject={dialog.subject}
        onClose={() => setDialog({ open: false, subject: null })}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete subject?"
        message={`"${toDelete?.name || ''}" will be permanently removed. This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}