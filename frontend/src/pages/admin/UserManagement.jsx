import { useCallback, useEffect, useState } from 'react';
import {
  Avatar, Box, Button, Card, Chip, IconButton, InputAdornment, LinearProgress, Table, TableBody,
  TableCell, TableContainer, TableHead, TablePagination, TableRow, TextField, Tooltip, Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import SearchIcon from "@mui/icons-material/Search";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteIcon from "@mui/icons-material/Delete";
import PersonSearchOutlinedIcon from "@mui/icons-material/PersonSearchOutlined";
import api, { getErrorMessage } from '../../api/axios';
import { useNotify } from '../../context/NotifyContext';
import useDebounce from '../../hooks/useDebounce';
import { colorFor, formatDate, initials } from '../../utils/format';
import PageHeader from '../../components/PageHeader';
import ConfirmDialog from '../../components/ConfirmDialog';
import UserFormDialog from './UserFormDialog';

export default function UserManagement({ resource, singular, plural }) {
  const notify = useNotify();

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);
  const [loading, setLoading] = useState(true);

  const [dialog, setDialog] = useState({ open: false, user: null });
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/${resource}`, {
        params: { page: page + 1, limit: rowsPerPage, search: debouncedSearch || undefined },
      });
      setRows(res.data.data.items);
      setTotal(res.data.data.pagination.total);
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [resource, page, rowsPerPage, debouncedSearch, notify]);

  useEffect(() => { load(); }, [load]);

  const handleSaved = (action) => {
    setDialog({ open: false, user: null });
    notify(`${singular} ${action} successfully`);
    load();
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/${resource}/${toDelete._id}`);
      notify(`${singular} deleted`);
      setToDelete(null);
      if (rows.length === 1 && page > 0) setPage(page - 1);
      else load();
    } catch (err) {
      notify(getErrorMessage(err), 'error');
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        title={plural}
        subtitle={`Add, edit and remove ${plural.toLowerCase()}.`}
        action={
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setDialog({ open: true, user: null })}>
            Add {singular}
          </Button>
        }
      />

      <Card>
        <Box sx={{ p: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <TextField
            size="small"
            placeholder={`Search ${plural.toLowerCase()} by name or email`}
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            sx={{ width: { xs: '100%', sm: 360 } }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>
                ),
              },
            }}
          />
          <Chip
            label={`${total} ${total === 1 ? singular.toLowerCase() : plural.toLowerCase()}`}
            sx={{ bgcolor: '#eaf2ff', color: 'primary.main' }}
          />
        </Box>

        <Box sx={{ height: 3 }}>{loading && <LinearProgress />}</Box>

        <TableContainer>
          <Table sx={{ minWidth: 640 }}>
            <TableHead>
              <TableRow>
                <TableCell>{singular}</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Joined</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((u) => (
                <TableRow key={u._id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar sx={{ bgcolor: colorFor(u.name), width: 40, height: 40, fontSize: 14, fontWeight: 700 }}>
                        {initials(u.name)}
                      </Avatar>
                      <Typography fontWeight={700}>{u.name}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>{u.email}</TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>{formatDate(u.createdAt)}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit">
                      <IconButton
                        onClick={() => setDialog({ open: true, user: u })}
                        sx={{ mr: 1, borderRadius: 2.5, bgcolor: '#eaf2ff', color: 'primary.main', '&:hover': { bgcolor: '#d6e6ff' } }}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton
                        onClick={() => setToDelete(u)}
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
                      <PersonSearchOutlinedIcon sx={{ fontSize: 36 }} />
                    </Box>
                    <Typography variant="h6">No {plural.toLowerCase()} found</Typography>
                    <Typography color="text.secondary">
                      {debouncedSearch ? 'Try a different search.' : `Click "Add ${singular}" to create the first one.`}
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

      <UserFormDialog
        open={dialog.open}
        user={dialog.user}
        resource={resource}
        singular={singular}
        onClose={() => setDialog({ open: false, user: null })}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete ${singular.toLowerCase()}?`}
        message={`${toDelete?.name || ''} will be permanently removed. This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}