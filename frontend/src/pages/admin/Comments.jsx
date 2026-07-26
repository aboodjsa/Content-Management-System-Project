import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, IconButton, Chip, MenuItem, TextField,
  Pagination, Alert, Dialog, DialogTitle, DialogContent, DialogActions, Button
} from '@mui/material';
import { Delete, CheckCircle, Block } from '@mui/icons-material';
import API from '../../api/axios';
import Loader from '../../components/common/Loader';

export default function Comments() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 });
  const [deleteId, setDeleteId] = useState(null);
  const [message, setMessage] = useState('');

  const page = parseInt(searchParams.get('page')) || 1;
  const status = searchParams.get('status') || '';

  const fetchComments = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (status) params.status = status;
      const res = await API.get('/comments', { params });
      setComments(res.data.data.comments);
      setPagination(res.data.data.pagination);
    } catch (_) { /* ignore */ }
    finally { setLoading(false); }
  }, [page, status]);

  useEffect(() => { fetchComments(); }, [fetchComments]);

  const updateStatus = async (id, newStatus) => {
    try {
      await API.put(`/comments/${id}/status`, { status: newStatus });
      setMessage(`Comment ${newStatus}`);
      fetchComments();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed');
    }
  };

  const handleDelete = async () => {
    try {
      await API.delete(`/comments/${deleteId}`);
      setMessage('Comment deleted');
      setDeleteId(null);
      fetchComments();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <Loader />;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Comments</Typography>

      {message && <Alert severity={message.includes('fail') ? 'error' : 'success'} sx={{ mb: 2 }} onClose={() => setMessage('')}>{message}</Alert>}

      <Box sx={{ mb: 3 }}>
        <TextField size="small" select label="Filter Status" value={status}
          onChange={(e) => {
            const p = new URLSearchParams(searchParams);
            if (e.target.value) p.set('status', e.target.value); else p.delete('status');
            p.set('page', '1');
            setSearchParams(p);
          }} sx={{ minWidth: 150 }}>
          <MenuItem value="">All</MenuItem>
          <MenuItem value="pending">Pending</MenuItem>
          <MenuItem value="approved">Approved</MenuItem>
          <MenuItem value="spam">Spam</MenuItem>
          <MenuItem value="trash">Trash</MenuItem>
        </TextField>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Author</TableCell>
              <TableCell>Post</TableCell>
              <TableCell>Content</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Date</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {comments.map((c) => (
              <TableRow key={c.comment_id} hover>
                <TableCell>{c.username || 'Anonymous'}</TableCell>
                <TableCell sx={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {c.post_title}
                </TableCell>
                <TableCell sx={{ maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {c.content}
                </TableCell>
                <TableCell>
                  <Chip label={c.status} size="small"
                    color={c.status === 'approved' ? 'success' : c.status === 'pending' ? 'warning' : c.status === 'spam' ? 'error' : 'default'} />
                </TableCell>
                <TableCell>{new Date(c.created_at).toLocaleDateString()}</TableCell>
                <TableCell align="right">
                  {c.status !== 'approved' && (
                    <IconButton size="small" color="success" onClick={() => updateStatus(c.comment_id, 'approved')}>
                      <CheckCircle />
                    </IconButton>
                  )}
                  {c.status !== 'spam' && (
                    <IconButton size="small" color="warning" onClick={() => updateStatus(c.comment_id, 'spam')}>
                      <Block />
                    </IconButton>
                  )}
                  <IconButton size="small" color="error" onClick={() => setDeleteId(c.comment_id)}>
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {pagination.totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
          <Pagination count={pagination.totalPages} page={pagination.currentPage}
            onChange={(e, val) => {
              const p = new URLSearchParams(searchParams);
              p.set('page', val.toString());
              setSearchParams(p);
            }} />
        </Box>
      )}

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Delete Comment</DialogTitle>
        <DialogContent>Are you sure?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
