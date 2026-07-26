import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, Button, IconButton, Menu, MenuItem,
  Avatar, Box, Container
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { useAuth } from '../../context/AuthContext';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <AppBar position="sticky" color="default" elevation={1}>
      <Container maxWidth="lg">
        <Toolbar disableGutters>
          <IconButton edge="start" sx={{ mr: 2, display: { md: 'none' } }}
            onClick={(e) => setAnchorEl(e.currentTarget)}>
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" component={RouterLink} to="/"
            sx={{ textDecoration: 'none', color: 'primary.main', fontWeight: 700, flexGrow: { xs: 1, md: 0 } }}>
            EduCMS
          </Typography>

          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 2, ml: 4, flexGrow: 1 }}>
            <Button component={RouterLink} to="/blog" color="inherit">Blog</Button>
          </Box>

          {user ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Button component={RouterLink} to="/admin" color="inherit" size="small">
                Dashboard
              </Button>
              <IconButton component={RouterLink} to="/admin/profile" size="small">
                <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 14 }}>
                  {user.username?.[0]?.toUpperCase()}
                </Avatar>
              </IconButton>
              <Button onClick={handleLogout} color="inherit" size="small">Logout</Button>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button component={RouterLink} to="/login" color="inherit">Login</Button>
              <Button component={RouterLink} to="/register" variant="contained" size="small">Register</Button>
            </Box>
          )}
        </Toolbar>
      </Container>

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        <MenuItem onClick={() => { setAnchorEl(null); navigate('/blog'); }}>Blog</MenuItem>
        {user && (
          <MenuItem onClick={() => { setAnchorEl(null); navigate('/admin'); }}>Dashboard</MenuItem>
        )}
      </Menu>
    </AppBar>
  );
}
