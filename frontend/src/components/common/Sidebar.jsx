import { useLocation, useNavigate } from 'react-router-dom';
import {
  Drawer, List, ListItemButton, ListItemIcon, ListItemText,
  Toolbar, Box, Typography
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ArticleIcon from '@mui/icons-material/Article';
import CategoryIcon from '@mui/icons-material/Category';
import LabelIcon from '@mui/icons-material/Label';
import CommentIcon from '@mui/icons-material/Comment';
import ImageIcon from '@mui/icons-material/Image';
import PeopleIcon from '@mui/icons-material/People';
import PersonIcon from '@mui/icons-material/Person';
import HomeIcon from '@mui/icons-material/Home';
import { useAuth } from '../../context/AuthContext';

const drawerWidth = 240;

const menuItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/admin', roles: ['admin', 'editor', 'author'] },
  { text: 'Posts', icon: <ArticleIcon />, path: '/admin/posts', roles: ['admin', 'editor', 'author'] },
  { text: 'Categories', icon: <CategoryIcon />, path: '/admin/categories', roles: ['admin', 'editor'] },
  { text: 'Tags', icon: <LabelIcon />, path: '/admin/tags', roles: ['admin', 'editor'] },
  { text: 'Comments', icon: <CommentIcon />, path: '/admin/comments', roles: ['admin', 'editor'] },
  { text: 'Media', icon: <ImageIcon />, path: '/admin/media', roles: ['admin', 'editor', 'author'] },
  { text: 'Users', icon: <PeopleIcon />, path: '/admin/users', roles: ['admin'] },
  { text: 'Profile', icon: <PersonIcon />, path: '/admin/profile', roles: ['admin', 'editor', 'author', 'subscriber'] },
];

export default function Sidebar({ mobileOpen, onToggle }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const drawer = (
    <Box>
      <Toolbar>
        <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>EduCMS</Typography>
      </Toolbar>
      <List>
        <ListItemButton onClick={() => navigate('/')}>
          <ListItemIcon><HomeIcon /></ListItemIcon>
          <ListItemText primary="View Site" />
        </ListItemButton>
        {menuItems
          .filter((item) => user && item.roles.includes(user.role))
          .map((item) => (
            <ListItemButton
              key={item.text}
              selected={location.pathname === item.path}
              onClick={() => { navigate(item.path); if (mobileOpen) onToggle(); }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          ))}
      </List>
    </Box>
  );

  return (
    <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
      <Drawer variant="temporary" open={mobileOpen} onClose={onToggle}
        sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: drawerWidth } }}>
        {drawer}
      </Drawer>
      <Drawer variant="permanent" open
        sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { width: drawerWidth } }}>
        {drawer}
      </Drawer>
    </Box>
  );
}
