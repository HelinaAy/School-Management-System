import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar, Avatar, Box, Button, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon,
  ListItemText, Menu, MenuItem, Toolbar, Typography,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import { useAuth } from '../context/AuthContext';
import { colorFor, initials } from '../utils/format';

const DRAWER = 270;

export default function AppLayout({ navItems }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchor, setAnchor] = useState(null);

  const current = navItems.find((i) => (i.end ? pathname === i.to : pathname.startsWith(i.to)));
  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  const handleLogout = () => {
    setAnchor(null);
    logout();
    navigate('/login', { replace: true });
  };

  const sidebar = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#fff', p: 2.5 }}>
      {/* Logo */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 1, py: 1, mb: 3 }}>
        <Box
          sx={{
            width: 42, height: 42, borderRadius: 3, display: 'grid', placeItems: 'center',
            background: 'linear-gradient(135deg, #60a5fa, #2563eb)',
            boxShadow: '0 8px 18px rgba(37,99,235,0.35)',
          }}
        >
          <SchoolRoundedIcon sx={{ color: '#fff' }} />
        </Box>
        <Box>
          <Typography fontWeight={800} fontSize={18} lineHeight={1.1}>EduManage</Typography>
          <Typography variant="caption" color="text.secondary">School System</Typography>
        </Box>
      </Box>

      <Typography
        variant="overline"
        sx={{ px: 1.5, color: '#9aa7c4', fontWeight: 700, letterSpacing: '0.1em' }}
      >
        Main menu
      </Typography>

      <List sx={{ flexGrow: 1, mt: 0.5 }}>
        {navItems.map((item) => (
          <ListItemButton
            key={item.to}
            component={NavLink}
            to={item.to}
            end={item.end}
            onClick={() => setMobileOpen(false)}
            sx={{
              borderRadius: 3, mb: 0.5, py: 1.2, color: 'text.secondary',
              '& .MuiListItemIcon-root': { color: '#9aa7c4', minWidth: 42 },
              '&:hover': { bgcolor: '#f4f8ff', color: 'primary.main' },
              '&:hover .MuiListItemIcon-root': { color: 'primary.main' },
              '&.active': {
                bgcolor: '#eaf2ff', color: 'primary.main',
                '& .MuiListItemIcon-root': { color: 'primary.main' },
                '& .MuiListItemText-primary': { fontWeight: 700 },
                '&::before': {
                  content: '""', position: 'absolute', left: -20, top: 10, bottom: 10, width: 4,
                  borderRadius: '0 4px 4px 0', bgcolor: 'primary.main',
                },
              },
            }}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} slotProps={{ primary: { fontSize: 15, fontWeight: 500 } }} />
          </ListItemButton>
        ))}
      </List>

      {/* User card */}
      <Box sx={{ p: 2, borderRadius: 4, bgcolor: '#f4f8ff' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
          <Avatar sx={{ bgcolor: colorFor(user?.name), width: 40, height: 40, fontSize: 14, fontWeight: 700 }}>
            {initials(user?.name)}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography noWrap fontWeight={700} fontSize={14}>{user?.name}</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
              {user?.role}
            </Typography>
          </Box>
        </Box>
        <Button
          fullWidth
          size="small"
          variant="outlined"
          startIcon={<LogoutIcon />}
          onClick={handleLogout}
          sx={{ bgcolor: '#fff', borderColor: '#dbe6fb' }}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${DRAWER}px)` },
          ml: { md: `${DRAWER}px` },
          bgcolor: 'rgba(244, 247, 254, 0.85)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <Toolbar sx={{ minHeight: 76, px: { xs: 2, md: 4 } }}>
          <IconButton edge="start" onClick={() => setMobileOpen(true)} sx={{ mr: 1, display: { md: 'none' } }}>
            <MenuIcon />
          </IconButton>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" lineHeight={1.2}>{current?.label || 'Dashboard'}</Typography>
            <Typography variant="caption" color="text.secondary">{today}</Typography>
          </Box>

          <Box
            onClick={(e) => setAnchor(e.currentTarget)}
            sx={{
              display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer',
              bgcolor: '#fff', borderRadius: 10, py: 0.7, pl: 0.7, pr: { xs: 0.7, sm: 2 },
              boxShadow: '0 4px 14px rgba(37,99,235,0.08)',
            }}
          >
            <Avatar sx={{ bgcolor: colorFor(user?.name), width: 36, height: 36, fontSize: 14, fontWeight: 700 }}>
              {initials(user?.name)}
            </Avatar>
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Typography fontSize={14} fontWeight={700} lineHeight={1.2}>{user?.name}</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                {user?.role}
              </Typography>
            </Box>
          </Box>

          <Menu
            anchorEl={anchor}
            open={Boolean(anchor)}
            onClose={() => setAnchor(null)}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            slotProps={{ paper: { sx: { mt: 1, borderRadius: 3, minWidth: 220, boxShadow: '0 16px 40px rgba(15,27,61,0.15)' } } }}
          >
            <Box sx={{ px: 2, py: 1.2 }}>
              <Typography fontWeight={700}>{user?.name}</Typography>
              <Typography variant="body2" color="text.secondary">{user?.email}</Typography>
            </Box>
            <Divider />
            <MenuItem onClick={handleLogout} sx={{ mt: 0.5 }}>
              <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: DRAWER }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: DRAWER, border: 0 } }}
        >
          {sidebar}
        </Drawer>
        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { width: DRAWER, border: 0, boxShadow: '4px 0 30px rgba(37,99,235,0.05)' },
          }}
        >
          {sidebar}
        </Drawer>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, minWidth: 0, p: { xs: 2, md: 4 }, pt: { xs: 1, md: 1 } }}>
        <Toolbar sx={{ minHeight: 76 }} />
        <Outlet />
      </Box>
    </Box>
  );
}