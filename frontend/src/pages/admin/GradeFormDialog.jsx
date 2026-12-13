import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, TextField,
} from '@mui/material';
import api, { getErrorMessage } from '../../api/axios';

export default function GradeFormDialog({ open, onClose, onSaved, grade }) {
  const isEdit = Boolean(grade);
  const [serverError, setServerError] = useState('');

  const {
    register, handleSubmit, reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { gradeName: '' } });

  useEffect(() => {
    if (open) {
      reset({ gradeName: grade?.gradeName || '' });
      setServerError('');
    }
  }, [open, grade, reset]);

  const { ref, ...rest } = register('gradeName', {
    validate: (v) => v.trim() !== '' || 'Grade name is required',
  });

  const onSubmit = async ({ gradeName }) => {
    setServerError('');
    try {
      if (isEdit) await api.put(`/grades/${grade._id}`, { gradeName: gradeName.trim() });
      else await api.post('/grades', { gradeName: gradeName.trim() });
      onSaved(isEdit ? 'updated' : 'created');
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  };

  return (
    <Dialog open={open} onClose={isSubmitting ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>{isEdit ? 'Edit grade' : 'Add grade'}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent>
          {serverError && <Alert severity="error" sx={{ mb: 2 }}>{serverError}</Alert>}
          <TextField
            label="Grade name"
            placeholder="e.g. Grade 5"
            fullWidth
            autoFocus
            sx={{ mt: 1 }}
            {...rest}
            inputRef={ref}
            error={!!errors.gradeName}
            helperText={errors.gradeName?.message}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} disabled={isSubmitting} color="inherit">Cancel</Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? <CircularProgress size={22} color="inherit" /> : isEdit ? 'Save changes' : 'Add grade'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}