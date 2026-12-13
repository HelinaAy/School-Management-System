import { Box, Card, Typography } from '@mui/material';
import ConstructionRoundedIcon from '@mui/icons-material/ConstructionRounded';
import PageHeader from './PageHeader';

export default function ComingSoon({ title, day }) {
  return (
    <>
      <PageHeader title={title} />
      <Card sx={{ py: 8, textAlign: 'center' }}>
        <Box sx={{ color: 'primary.main', mb: 1 }}><ConstructionRoundedIcon sx={{ fontSize: 44 }} /></Box>
        <Typography variant="h6">Coming on {day}</Typography>
        <Typography color="text.secondary">This page is part of the next steps of the build.</Typography>
      </Card>
    </>
  );
}