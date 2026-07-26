import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Box, Typography, Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip, IconButton, TextField, MenuItem,
  Pagination, Alert, Dialog, DialogTitle, DialogContent, DialogActions, Avatar
} from '@mui/material';
import { Delete, Block, CheckCircle } from '@mui/icons-material';
import API from '../../api/axios';
import Loader from '../../components/common/Loader';

export default function Users() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 });
  const [roleDialog, setRoleDialog] = useState(null);
  const [newRole, setNewRole] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [message, setMessage] = useState('');

  const page = parseInt(searchParams.get('page')) || 1;
  const search = searchParams.get('search') || '';
  const role = searchParams.get('role') || '';

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (search) params.search = search;
      if (role) params.role = role;
      const res = await API.get('/users', { params });
      setUsers(res.data.data.users);
      setPagination(res.data.data.pagination);
    } catch (_) { /* ignore */ }
    finally { setLoading(false); }
  }, [page, search, role]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const updateRole = async () => {
    try {
      await API.put(`/users/${roleDialog.user_id}/role`, { role: newRole });
      setMessage('Role updated');
      setRoleDialog(null);
      fetchUsers();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed');
    }
  };

  const toggleStatus = async (userId) => {
    try {
      await API.put(`/users/${userId}/toggle-status`);
      setMessage('Status toggled');
      fetchUsers();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed');
    }
  };

  const handleDelete = async () => {
    try {
      await API.delete(`/users/${deleteId}`);
      setMessage('User deleted');
      setDeleteId(null);
      fetchUsers();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <Loader />;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Users</Typography>

      {message && <Alert severity={message.includes('fail') ? 'error' : 'success'} sx={{ mb: 2 }} onClose={() => setMessage('')}>{message}</Alert>}

      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <TextField size="small" label="Search" value={search}
          onChange={(e) => {
            const p = new URLSearchParams(searchParams);
            if (e.target.value) p.set('search', e.target.value); else p.delete('search');
            p.set('page', '1');
            setSearchParams(p);
          }} sx={{ minWidth: 200 }} />
        <TextField size="small" select label="Role" value={role}
          onChange={(e) => {
            const p = new URLSearchParams(searchParams);
            if (e.target.value) p.set('role', e.target.value); else p.delete('role');
            p.set('page', '1');
            setSearchParams(p);
          }} sx={{ minWidth: 120 }}>
          <MenuItem value="">All</MenuItem>
          <MenuItem value="admin">Admin</MenuItem>
          <MenuItem value="editor">Editor</MenuItem>
          <MenuItem value="author">Author</MenuItem>
          <MenuItem value="subscriber">Subscriber</MenuItem>
        </TextField>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>User</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Verified</TableCell>
              <TableCell>Joined</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.user_id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ width: 28, height: 28, fontSize: 12 }}>
                      {u.username?.[0]?.toUpperCase()}
                    </Avatar>
                    {u.username}
                  </Box>
                </TableCell>
                <TableCell>{u.email}</TableCell>
                <TableCell>
                  <Chip label={u.role} size="small"
                    color={u.role === 'admin' ? 'error' : u.role === 'editor' ? 'primary' : u.role === 'author' ? 'info' : 'default'} />
                </TableCell>
                <TableCell>
                  <Chip label={u.is_active ? 'Active' : 'Inactive'} size="small" color={u.is_active ? 'success' : 'default'} />
                </TableCell>
                <TableCell>{u.email_verified ? 'Yes' : 'No'}</TableCell>
                <TableCell>{new Date(u.created_at).toLocaleDateString()}</TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => { setRoleDialog(u); setNewRole(u.role); }}>
                    <Chip label="Role" size="small" variant="outlined" />
                  </IconButton>
                  <IconButton size="small" onClick={() => toggleStatus(u.user_id)}>
                    {u.is_active ? <Block color="warning" /> : <CheckCircle color="success" />}
                  </IconButton>
                  <IconButton size="small" color="error" onClick={() => setDeleteId(u.user_id)}>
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

      <Dialog open={!!roleDialog} onClose={() => setRoleDialog(null)}>
        <DialogTitle>Change Role: {roleDialog?.username}</DialogTitle>
        <DialogContent>
          <TextField select fullWidth label="Role" value={newRole}
            onChange={(e) => setNewRole(e.target.value)} sx={{ mt: 2 }}>
            <MenuItem value="admin">Admin</MenuItem>
            <MenuItem value="editor">Editor</MenuItem>
            <MenuItem value="author">Author</MenuItem>
            <MenuItem value="subscriber">Subscriber</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRoleDialog(null)}>Cancel</Button>
          <Button onClick={updateRole} variant="contained">Update</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Delete User</DialogTitle>
        <DialogContent>Are you sure?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
