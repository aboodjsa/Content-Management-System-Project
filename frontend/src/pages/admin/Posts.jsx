import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Box, Typography, Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip, IconButton, TextField, MenuItem,
  Pagination, Alert, Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import { Add, Edit, Delete, Visibility } from '@mui/icons-material';
import API from '../../api/axios';
import Loader from '../../components/common/Loader';
import { useAuth } from '../../context/AuthContext';

export default function Posts() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 });
  const [deleteId, setDeleteId] = useState(null);
  const [message, setMessage] = useState('');

  const page = parseInt(searchParams.get('page')) || 1;
  const status = searchParams.get('status') || '';
  const search = searchParams.get('search') || '';

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (status) params.status = status;
      if (search) params.search = search;
      const res = await API.get('/posts', { params });
      setPosts(res.data.data.posts);
      setPagination(res.data.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const updateParams = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    if (key !== 'page') params.set('page', '1');
    setSearchParams(params);
  };

  const handleDelete = async () => {
    try {
      await API.delete(`/posts/${deleteId}`);
      setMessage('Post deleted successfully');
      setDeleteId(null);
      fetchPosts();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Posts</Typography>
        {user && ['admin', 'editor', 'author'].includes(user.role) && (
          <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/admin/posts/new')}>
            New Post
          </Button>
        )}
      </Box>

      {message && <Alert severity={message.includes('failed') ? 'error' : 'success'} sx={{ mb: 2 }} onClose={() => setMessage('')}>{message}</Alert>}

      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <TextField size="small" label="Search" value={search}
          onChange={(e) => updateParams('search', e.target.value)} sx={{ minWidth: 200 }} />
        <TextField size="small" select label="Status" value={status}
          onChange={(e) => updateParams('status', e.target.value)} sx={{ minWidth: 120 }}>
          <MenuItem value="">All</MenuItem>
          <MenuItem value="published">Published</MenuItem>
          <MenuItem value="draft">Draft</MenuItem>
          <MenuItem value="archived">Archived</MenuItem>
        </TextField>
      </Box>

      {loading ? <Loader /> : (
        <>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Title</TableCell>
                  <TableCell>Author</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Views</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {posts.map((post) => (
                  <TableRow key={post.post_id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{post.title}</Typography>
                    </TableCell>
                    <TableCell>{post.author_name}</TableCell>
                    <TableCell>{post.category_name || '-'}</TableCell>
                    <TableCell>
                      <Chip label={post.status} size="small"
                        color={post.status === 'published' ? 'success' : post.status === 'draft' ? 'warning' : 'default'} />
                    </TableCell>
                    <TableCell>{post.view_count}</TableCell>
                    <TableCell>{new Date(post.created_at).toLocaleDateString()}</TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => navigate(`/blog/${post.slug}`)} target="_blank"><Visibility /></IconButton>
                      <IconButton size="small" onClick={() => navigate(`/admin/posts/${post.post_id}`)}><Edit /></IconButton>
                      <IconButton size="small" color="error" onClick={() => setDeleteId(post.post_id)}><Delete /></IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {posts.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center">No posts found.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {pagination.totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
              <Pagination count={pagination.totalPages} page={pagination.currentPage}
                onChange={(e, val) => updateParams('page', val.toString())} />
            </Box>
          )}
        </>
      )}

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Delete Post</DialogTitle>
        <DialogContent>Are you sure you want to delete this post? This action cannot be undone.</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
