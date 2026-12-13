import { Box, Chip, Typography } from '@mui/material';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import { useAuth } from '../context/AuthContext';
import { SHADOW } from '../theme';

export default function WelcomeBanner({ subtitle }) {
  const { user } = useAuth();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <Box
      sx={{
        position: 'relative', overflow: 'hidden', borderRadius: 5, p: { xs: 3, md: 4.5 }, mb: 3.5,
        background: 'linear-gradient(120deg, #d6e6ff 0%, #eaf2ff 50%, #ffffff 100%)',
        boxShadow: SHADOW, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}
    >
      <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 520 }}>
        <Chip
          label={user?.role}
          size="small"
          sx={{ mb: 1.5, bgcolor: '#fff', color: 'primary.main', textTransform: 'capitalize', boxShadow: '0 2px 8px rgba(37,99,235,0.12)' }}
        />
        <Typography variant="h4" sx={{ fontSize: { xs: 24, md: 32 } }}>
          {greeting}, {user?.name?.split(' ')[0]} 
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>{subtitle}</Typography>
      </Box>

      {/* Decorative shapes */}
      <Box sx={{ display: { xs: 'none', md: 'block' }, position: 'relative', width: 240, height: 130, mr: 2 }}>
        <Box sx={{ position: 'absolute', right: 0, top: -30, width: 170, height: 170, borderRadius: '50%', bgcolor: 'rgba(37,99,235,0.10)' }} />
        <Box sx={{ position: 'absolute', right: 90, bottom: -20, width: 90, height: 90, borderRadius: '50%', bgcolor: 'rgba(96,165,250,0.25)' }} />
        <Box sx={{ position: 'absolute', left: 20, top: 10, width: 18, height: 18, borderRadius: '50%', bgcolor: '#93c5fd' }} />
        <Box
          sx={{
            position: 'absolute', right: 40, top: 22, width: 84, height: 84, borderRadius: 5, display: 'grid',
            placeItems: 'center', bgcolor: '#fff', transform: 'rotate(-8deg)',
            boxShadow: '0 16px 32px rgba(37,99,235,0.2)',
          }}
        >
          <SchoolRoundedIcon sx={{ fontSize: 46, color: 'primary.main' }} />
        </Box>
      </Box>
    </Box>
  );
}