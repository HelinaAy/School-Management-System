import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Typography } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../utils/roles';

export default function Unauthorized() {
  const { user } = useAuth();
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', textAlign: 'center', p: 2 }}>
      <Box>
        <Typography variant="h3" fontWeight={600}>403</Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          You do not have permission to view this page.
        </Typography>
        <Button variant="contained" component={RouterLink} to={user ? homeFor(user.role) : '/login'}>
          Go to my dashboard
        </Button>
      </Box>
    </Box>
  );
}