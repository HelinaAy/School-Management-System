import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField,
} from '@mui/material';
import api, { getErrorMessage } from '../../api/axios';

export default function SubjectFormDialog({ open, onClose, onSaved, subject }) {
  const isEdit = Boolean(subject);
  const [serverError, setServerError] = useState('');

  const {
    register, handleSubmit, reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { name: '', description: '' } });

  useEffect(() => {
    if (open) {
      reset({ name: subject?.name || '', description: subject?.description || '' });
      setServerError('');
    }
  }, [open, subject, reset]);

  const field = (name, rules) => {
    const { ref, ...rest } = register(name, rules);
    return { ...rest, inputRef: ref, error: !!errors[name], helperText: errors[name]?.message };
  };

  const onSubmit = async (values) => {
    setServerError('');
    const payload = { name: values.name.trim(), description: values.description.trim() };
    try {
      if (isEdit) await api.put(`/subjects/${subject._id}`, payload);
      else await api.post('/subjects', payload);
      onSaved(isEdit ? 'updated' : 'created');
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  };

  return (
    <Dialog open={open} onClose={isSubmitting ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>{isEdit ? 'Edit subject' : 'Add subject'}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent>
          {serverError && <Alert severity="error" sx={{ mb: 2 }}>{serverError}</Alert>}
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField
              label="Subject name"
              fullWidth
              autoFocus
              {...field('name', { validate: (v) => v.trim() !== '' || 'Subject name is required' })}
            />
            <TextField label="Description (optional)" fullWidth multiline rows={3} {...field('description')} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} disabled={isSubmitting} color="inherit">Cancel</Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? <CircularProgress size={22} color="inherit" /> : isEdit ? 'Save changes' : 'Add subject'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}