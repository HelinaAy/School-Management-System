import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton, InputAdornment, Stack, TextField,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import api, { getErrorMessage } from '../../api/axios';

export default function UserFormDialog({ open, onClose, onSaved, resource, singular, user }) {
  const isEdit = Boolean(user);
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const {
    register, handleSubmit, reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { name: '', email: '', password: '' } });

  // Fill the form with the user being edited (or clear it) each time the dialog opens
  useEffect(() => {
    if (open) {
      reset({ name: user?.name || '', email: user?.email || '', password: '' });
      setServerError('');
      setShowPassword(false);
    }
  }, [open, user, reset]);

  const field = (name, rules) => {
    const { ref, ...rest } = register(name, rules);
    return { ...rest, inputRef: ref, error: !!errors[name], helperText: errors[name]?.message };
  };

  const onSubmit = async (values) => {
    setServerError('');
    const payload = { name: values.name.trim(), email: values.email.trim() };
    if (values.password) payload.password = values.password;

    try {
      if (isEdit) await api.put(`/${resource}/${user._id}`, payload);
      else await api.post(`/${resource}`, payload);
      onSaved(isEdit ? 'updated' : 'created');
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  };

  return (
    <Dialog open={open} onClose={isSubmitting ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>{isEdit ? `Edit ${singular}` : `Add ${singular}`}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent>
          {serverError && <Alert severity="error" sx={{ mb: 2 }}>{serverError}</Alert>}
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField
              label="Full name"
              fullWidth
              autoFocus
              {...field('name', { required: 'Name is required', validate: (v) => v.trim() !== '' || 'Name is required' })}
            />
            <TextField
              label="Email"
              type="email"
              fullWidth
              {...field('email', {
                required: 'Email is required',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
              })}
            />
            <TextField
              label={isEdit ? 'New password (leave blank to keep)' : 'Password'}
              type={showPassword ? 'text' : 'password'}
              fullWidth
              {...field('password', {
                required: isEdit ? false : 'Password is required',
                minLength: { value: 6, message: 'Password must be at least 6 characters' },
              })}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton edge="end" onClick={() => setShowPassword((s) => !s)}>
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} disabled={isSubmitting} color="inherit">Cancel</Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? <CircularProgress size={22} color="inherit" /> : isEdit ? 'Save changes' : `Add ${singular}`}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}