import { useEffect, useState } from 'react';
import {
  Alert, Autocomplete, Avatar, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, LinearProgress, Stack, TextField, Typography,
} from '@mui/material';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import api, { getErrorMessage } from '../../api/axios';
import { colorFor, initials } from '../../utils/format';

// The API returns max 100 per page, so load every page
const fetchAll = async (resource) => {
  const items = [];
  let page = 1;
  let pages = 1;
  do {
    const res = await api.get(`/${resource}`, { params: { page, limit: 100 } });
    items.push(...res.data.data.items);
    pages = res.data.data.pagination.pages;
    page += 1;
  } while (page <= pages);
  return items;
};

const SECTIONS = [
  { key: 'teachers', label: 'Teachers', placeholder: 'Choose teachers', icon: <BadgeOutlinedIcon />, color: '#2563eb', bg: '#eaf2ff' },
  { key: 'students', label: 'Students', placeholder: 'Choose students', icon: <GroupsOutlinedIcon />, color: '#0891b2', bg: '#e0f7fb' },
  { key: 'subjects', label: 'Subjects', placeholder: 'Choose subjects', icon: <MenuBookOutlinedIcon />, color: '#059669', bg: '#dcfce7' },
];

export default function AssignDialog({ open, grade, onClose, onSaved }) {
  const [options, setOptions] = useState({ teachers: [], students: [], subjects: [] });
  const [selected, setSelected] = useState({ teachers: [], students: [], subjects: [] });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !grade) return;
    let cancelled = false;

    setError('');
    setLoading(true);
    setSelected({
      teachers: grade.teachers || [],
      students: grade.students || [],
      subjects: grade.subjects || [],
    });

    Promise.all([fetchAll('teachers'), fetchAll('students'), fetchAll('subjects')])
      .then(([teachers, students, subjects]) => {
        if (!cancelled) setOptions({ teachers, students, subjects });
      })
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false));

    return () => { cancelled = true; };
  }, [open, grade]);

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const ids = (list) => list.map((x) => x._id);
      await Promise.all([
        api.put(`/grades/${grade._id}/teachers`, { teachers: ids(selected.teachers) }),
        api.put(`/grades/${grade._id}/students`, { students: ids(selected.students) }),
        api.put(`/grades/${grade._id}/subjects`, { subjects: ids(selected.subjects) }),
      ]);
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 0.5 }}>
        <Typography variant="h6">Assign to {grade?.gradeName}</Typography>
        <Typography variant="body2" color="text.secondary" fontWeight={400}>
          Students will see marks only for the subjects of their grade.
        </Typography>
      </DialogTitle>

      {loading && <LinearProgress sx={{ mt: 1.5 }} />}

      <DialogContent sx={{ pt: 2.5 }}>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Stack spacing={3}>
          {SECTIONS.map((s) => (
            <Box key={s.key}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 1 }}>
                <Box sx={{ width: 32, height: 32, borderRadius: 2, bgcolor: s.bg, color: s.color, display: 'grid', placeItems: 'center' }}>
                  {s.icon}
                </Box>
                <Typography fontWeight={700}>{s.label}</Typography>
                <Typography variant="body2" color="text.secondary">({selected[s.key].length} selected)</Typography>
              </Box>

              <Autocomplete
                multiple
                disableCloseOnSelect
                filterSelectedOptions
                disabled={loading || saving}
                options={options[s.key]}
                value={selected[s.key]}
                onChange={(_, value) => setSelected((prev) => ({ ...prev, [s.key]: value }))}
                getOptionLabel={(o) => o.name}
                isOptionEqualToValue={(a, b) => a._id === b._id}
                noOptionsText={`No ${s.label.toLowerCase()} available`}
                renderInput={(params) => <TextField {...params} placeholder={s.placeholder} />}
                renderOption={(props, option) => {
                  const { key, ...rest } = props;
                  return (
                    <Box component="li" key={key} {...rest} sx={{ display: 'flex', gap: 1.5 }}>
                      <Avatar sx={{ bgcolor: colorFor(option.name), width: 30, height: 30, fontSize: 12, fontWeight: 700 }}>
                        {initials(option.name)}
                      </Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography fontSize={14} fontWeight={600} noWrap>{option.name}</Typography>
                        {(option.email || option.description) && (
                          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                            {option.email || option.description}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  );
                }}
                sx={{ '& .MuiChip-root': { bgcolor: s.bg, color: s.color, fontWeight: 600 }, '& .MuiChip-deleteIcon': { color: s.color } }}
              />
            </Box>
          ))}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={saving} color="inherit">Cancel</Button>
        <Button variant="contained" onClick={handleSave} disabled={loading || saving}>
          {saving ? <CircularProgress size={22} color="inherit" /> : 'Save assignments'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}