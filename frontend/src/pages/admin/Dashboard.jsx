import { useState, useEffect } from 'react';
import { Grid, Paper, Typography, Box } from '@mui/material';
import ArticleIcon from '@mui/icons-material/Article';
import CommentIcon from '@mui/icons-material/Comment';
import PeopleIcon from '@mui/icons-material/People';
import VisibilityIcon from '@mui/icons-material/Visibility';
import API from '../../api/axios';
import Loader from '../../components/common/Loader';
import { useAuth } from '../../context/AuthContext';

function StatCard({ icon, label, value, color }) {
  return (
    <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
      <Box sx={{ bgcolor: `${color}.light`, borderRadius: 2, p: 1.5, display: 'flex' }}>
        {icon}
      </Box>
      <Box>
        <Typography variant="h4">{value ?? '-'}</Typography>
        <Typography variant="body2" color="text.secondary">{label}</Typography>
      </Box>
    </Paper>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [postRes, commentRes, userRes] = await Promise.all([
          API.get('/posts/statistics'),
          API.get('/comments/statistics'),
          API.get('/users/statistics')
        ]);
        setStats({
          posts: postRes.data.data.statistics,
          comments: commentRes.data.data.statistics,
          users: userRes.data.data.statistics
        });
      } catch (_) { /* ignore */ }
      finally { setLoading(false); }
    };
    fetchStats();
  }, []);

  if (loading) return <Loader />;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Dashboard</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Welcome back, {user?.first_name || user?.username}!
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<ArticleIcon />} label="Total Posts" value={stats?.posts?.total_posts} color="primary" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<VisibilityIcon />} label="Total Views" value={stats?.posts?.total_views} color="success" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<CommentIcon />} label="Comments" value={stats?.comments?.total_comments} color="info" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<PeopleIcon />} label="Users" value={stats?.users?.total_users} color="warning" />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Post Overview</Typography>
            <Typography variant="body2">Published: {stats?.posts?.published_posts}</Typography>
            <Typography variant="body2">Drafts: {stats?.posts?.draft_posts}</Typography>
            <Typography variant="body2">Archived: {stats?.posts?.archived_posts}</Typography>
            <Typography variant="body2">Featured: {stats?.posts?.featured_posts}</Typography>
            <Typography variant="body2">Likes: {stats?.posts?.total_likes}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Users Overview</Typography>
            <Typography variant="body2">Admins: {stats?.users?.admins}</Typography>
            <Typography variant="body2">Editors: {stats?.users?.editors}</Typography>
            <Typography variant="body2">Authors: {stats?.users?.authors}</Typography>
            <Typography variant="body2">Subscribers: {stats?.users?.subscribers}</Typography>
            <Typography variant="body2">Active: {stats?.users?.active_users}</Typography>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
