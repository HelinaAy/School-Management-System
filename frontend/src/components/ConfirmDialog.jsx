import { Box, Button, Dialog, DialogActions, DialogContent, Typography } from '@mui/material';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';

export default function ConfirmDialog({
  open, title, message, confirmText = 'Delete', loading = false, onConfirm, onClose,
}) {
  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogContent sx={{ pt: 3.5, textAlign: 'center' }}>
        <Box
          sx={{
            width: 56, height: 56, borderRadius: '50%', bgcolor: '#fee2e2', color: 'error.main',
            display: 'grid', placeItems: 'center', mx: 'auto', mb: 2,
          }}
        >
          <WarningAmberRoundedIcon />
        </Box>
        <Typography variant="h6" gutterBottom>{title}</Typography>
        <Typography color="text.secondary">{message}</Typography>
      </DialogContent>
      <DialogActions sx={{ p: 2.5, pt: 0, justifyContent: 'center', gap: 1 }}>
        <Button onClick={onClose} disabled={loading} color="inherit" variant="outlined">Cancel</Button>
        <Button onClick={onConfirm} disabled={loading} color="error" variant="contained">
          {loading ? 'Deleting…' : confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
}