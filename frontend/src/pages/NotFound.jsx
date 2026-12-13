import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Typography } from '@mui/material';

export default function NotFound() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', textAlign: 'center', p: 2 }}>
      <Box>
        <Typography variant="h3" fontWeight={600}>404</Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>Page not found.</Typography>
        <Button variant="contained" component={RouterLink} to="/">Go home</Button>
      </Box>
    </Box>
  );
}