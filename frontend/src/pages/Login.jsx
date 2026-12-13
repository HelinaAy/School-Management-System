import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  Alert, Box, Button, Card, Chip, CircularProgress, IconButton, InputAdornment, Stack, TextField, Typography,
} from '@mui/material';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import EditNoteRoundedIcon from '@mui/icons-material/EditNoteRounded';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/axios';
import { homeFor } from '../utils/roles';
import { SHADOW } from '../theme';

const FEATURES = [
  { icon: <GroupsOutlinedIcon />, title: 'Role-based access', text: 'Admins, teachers and students see only what they need.' },
  { icon: <EditNoteRoundedIcon />, title: 'Marks made easy', text: 'Teachers record and update results in seconds.' },
  { icon: <InsightsRoundedIcon />, title: 'Clear progress', text: 'Students view their marks and averages anytime.' },
];

const DEMO = [
  { label: 'Admin', email: 'admin@school.com', password: 'Admin@123' },
  { label: 'Teacher', email: 'teacher@school.com', password: 'Teacher@123' },
  { label: 'Student', email: 'student@school.com', password: 'Student@123' },
];

const BARS = [45, 70, 55, 90, 65, 80];

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const {
    register, handleSubmit, setValue,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: '', password: '' } });

  const field = (name, rules) => {
    const { ref, ...rest } = register(name, rules);
    return { ...rest, inputRef: ref, error: !!errors[name], helperText: errors[name]?.message };
  };

  if (user) return <Navigate to={homeFor(user.role)} replace />;

  const fillDemo = (d) => {
    setValue('email', d.email, { shouldValidate: true });
    setValue('password', d.password, { shouldValidate: true });
    setServerError('');
  };

  const onSubmit = async ({ email, password }) => {
    setServerError('');
    try {
      const loggedIn = await login(email.trim(), password);
      navigate(homeFor(loggedIn.role), { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', bgcolor: '#fff' }}>
      {/* LEFT: brand panel */}
      <Box
        sx={{
          display: { xs: 'none', lg: 'flex' }, flex: 1.1, flexDirection: 'column', justifyContent: 'space-between',
          p: 7, position: 'relative', overflow: 'hidden',
          background: 'linear-gradient(160deg, #eaf2ff 0%, #d6e6ff 100%)',
        }}
      >
        <Box sx={{ position: 'absolute', right: -120, top: -120, width: 380, height: 380, borderRadius: '50%', bgcolor: 'rgba(37,99,235,0.07)' }} />
        <Box sx={{ position: 'absolute', left: -80, bottom: -120, width: 320, height: 320, borderRadius: '50%', bgcolor: 'rgba(96,165,250,0.18)' }} />

        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ position: 'relative' }}>
          <Box
            sx={{
              width: 46, height: 46, borderRadius: 3, display: 'grid', placeItems: 'center',
              background: 'linear-gradient(135deg, #60a5fa, #2563eb)', boxShadow: '0 8px 18px rgba(37,99,235,0.35)',
            }}
          >
            <SchoolRoundedIcon sx={{ color: '#fff' }} />
          </Box>
          <Typography variant="h6" fontWeight={800}>EduManage</Typography>
        </Stack>

        <Box sx={{ position: 'relative' }}>
          <Typography variant="h3" sx={{ lineHeight: 1.15, mb: 2, maxWidth: 480 }}>
            Everything your school needs, in one place.
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 4, fontSize: 17, maxWidth: 440 }}>
            A simple, secure way to manage teachers, students, subjects and results.
          </Typography>

          {/* Floating preview cards */}
          <Box sx={{ position: 'relative', height: 190, maxWidth: 480, mb: 4 }}>
            <Card sx={{ position: 'absolute', left: 0, top: 10, width: 200, p: 2.5 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>Total students</Typography>
              <Typography variant="h4" sx={{ my: 0.5 }}>1,248</Typography>
              <Chip size="small" label="+12% this term" sx={{ bgcolor: '#d1fae5', color: '#047857' }} />
            </Card>
            <Card sx={{ position: 'absolute', right: 0, top: 50, width: 240, p: 2.5, boxShadow: '0 20px 40px rgba(37,99,235,0.15)' }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>Class average</Typography>
              <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1, height: 64, mt: 1.5 }}>
                {BARS.map((h, i) => (
                  <Box
                    key={i}
                    sx={{
                      flex: 1, height: `${h}%`, borderRadius: 1.5,
                      background: i === 3 ? 'linear-gradient(180deg,#3b82f6,#2563eb)' : '#dbe8ff',
                    }}
                  />
                ))}
              </Box>
            </Card>
          </Box>

          <Stack spacing={2}>
            {FEATURES.map((f) => (
              <Stack key={f.title} direction="row" spacing={2} alignItems="center">
                <Box
                  sx={{
                    width: 42, height: 42, borderRadius: 3, bgcolor: '#fff', color: 'primary.main',
                    display: 'grid', placeItems: 'center', boxShadow: SHADOW, flexShrink: 0,
                  }}
                >
                  {f.icon}
                </Box>
                <Box>
                  <Typography fontWeight={700} fontSize={15}>{f.title}</Typography>
                  <Typography variant="body2" color="text.secondary">{f.text}</Typography>
                </Box>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ position: 'relative' }}>
          © {new Date().getFullYear()} EduManage
        </Typography>
      </Box>

      {/* RIGHT: form */}
      <Box sx={{ flex: 1, display: 'grid', placeItems: 'center', p: 3 }}>
        <Box sx={{ width: '100%', maxWidth: 410 }}>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 4, display: { lg: 'none' } }}>
            <Box
              sx={{
                width: 42, height: 42, borderRadius: 3, display: 'grid', placeItems: 'center',
                background: 'linear-gradient(135deg, #60a5fa, #2563eb)',
              }}
            >
              <SchoolRoundedIcon sx={{ color: '#fff' }} />
            </Box>
            <Typography variant="h6" fontWeight={800}>EduManage</Typography>
          </Stack>

          <Typography variant="h4" gutterBottom>Welcome back 👋</Typography>
          <Typography color="text.secondary" sx={{ mb: 3.5 }}>
            Sign in to your account to continue.
          </Typography>

          {serverError && <Alert severity="error" sx={{ mb: 2 }}>{serverError}</Alert>}

          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <TextField
              label="Email address"
              type="email"
              fullWidth
              margin="normal"
              autoComplete="email"
              {...field('email', {
                required: 'Email is required',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
              })}
            />
            <TextField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              fullWidth
              margin="normal"
              autoComplete="current-password"
              {...field('password', { required: 'Password is required' })}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton edge="end" onClick={() => setShowPassword((s) => !s)} aria-label="toggle password">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Button type="submit" variant="contained" fullWidth size="large" disabled={isSubmitting} sx={{ mt: 2.5, py: 1.5, fontSize: 16 }}>
              {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Sign in'}
            </Button>
          </Box>

          <Box sx={{ mt: 4, p: 2.5, borderRadius: 4, bgcolor: '#f4f8ff' }}>
            <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ display: 'block', mb: 1.2 }}>
              TRY A DEMO ACCOUNT
            </Typography>
            <Stack direction="row" spacing={1}>
              {DEMO.map((d) => (
                <Chip
                  key={d.label}
                  label={d.label}
                  onClick={() => fillDemo(d)}
                  sx={{ bgcolor: '#fff', color: 'primary.main', boxShadow: '0 2px 8px rgba(37,99,235,0.1)', '&:hover': { bgcolor: '#eaf2ff' } }}
                />
              ))}
            </Stack>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}