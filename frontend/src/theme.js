import { createTheme } from '@mui/material/styles';

// Reused across components
export const SHADOW = '0 10px 30px rgba(37, 99, 235, 0.07)';
export const SHADOW_HOVER = '0 16px 40px rgba(37, 99, 235, 0.15)';

const theme = createTheme({
  palette: {
    primary: { main: '#2563eb', light: '#60a5fa', dark: '#1d4ed8', contrastText: '#ffffff' },
    secondary: { main: '#06b6d4' },
    success: { main: '#10b981' },
    warning: { main: '#f59e0b' },
    error: { main: '#ef4444' },
    background: { default: '#f4f7fe', paper: '#ffffff' },
    text: { primary: '#0f1b3d', secondary: '#6b7a99' },
    divider: '#e6ecf8',
  },
  shape: { borderRadius: 16 },
  typography: {
    fontFamily: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
    h3: { fontWeight: 800, letterSpacing: '-0.02em' },
    h4: { fontWeight: 800, letterSpacing: '-0.02em' },
    h5: { fontWeight: 700, letterSpacing: '-0.01em' },
    h6: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: { body: { WebkitFontSmoothing: 'antialiased' } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 12, padding: '9px 20px' },
        containedPrimary: {
          background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
          boxShadow: '0 6px 16px rgba(37, 99, 235, 0.3)',
          '&:hover': {
            background: 'linear-gradient(135deg, #2f74ec 0%, #1d4ed8 100%)',
            boxShadow: '0 8px 22px rgba(37, 99, 235, 0.4)',
          },
          '&.Mui-disabled': { background: '#cbd5e1', boxShadow: 'none', color: '#fff' },
        },
      },
    },
    MuiCard: {
      styleOverrides: { root: { borderRadius: 20, border: 'none', boxShadow: SHADOW } },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiDialog: {
      styleOverrides: { paper: { borderRadius: 24, boxShadow: '0 24px 60px rgba(15, 27, 61, 0.18)' } },
    },
    MuiAlert: { styleOverrides: { root: { borderRadius: 12 } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: '#f8faff',
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#bcd0f5' },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#2563eb' },
        },
        notchedOutline: { borderColor: '#e3eaf7' },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: '1px solid #f0f4fc', padding: '14px 16px' },
        head: {
          fontWeight: 700,
          color: '#8a97b5',
          fontSize: 12,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          backgroundColor: '#fafcff',
        },
      },
    },
    MuiTableRow: {
      styleOverrides: { root: { '&.MuiTableRow-hover:hover': { backgroundColor: '#f6f9ff' } } },
    },
  },
});

export default theme;