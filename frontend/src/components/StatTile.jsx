import { Box, Card, Skeleton, Typography } from '@mui/material';

export default function StatTile({ icon, label, value, gradient, glow }) {
  return (
    <Card
      sx={{
        position: 'relative', overflow: 'hidden', p: 3, color: '#fff', background: gradient,
        boxShadow: `0 14px 28px ${glow}`,
      }}
    >
      <Box sx={{ position: 'absolute', right: -30, bottom: -40, width: 130, height: 130, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.14)' }} />
      <Box sx={{ position: 'absolute', right: 40, top: -30, width: 70, height: 70, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.1)' }} />
      <Box sx={{ position: 'relative', width: 48, height: 48, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.22)', display: 'grid', placeItems: 'center', mb: 2.5 }}>
        {icon}
      </Box>
      <Box sx={{ position: 'relative' }}>
        {value === undefined ? (
          <Skeleton width={70} height={52} sx={{ bgcolor: 'rgba(255,255,255,0.3)' }} />
        ) : (
          <Typography variant="h3" sx={{ lineHeight: 1.1 }}>{value}</Typography>
        )}
        <Typography sx={{ opacity: 0.9, fontWeight: 500 }}>{label}</Typography>
      </Box>
    </Card>
  );
}