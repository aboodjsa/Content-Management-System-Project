import { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, IconButton, TextField, Dialog, DialogTitle,
  DialogContent, DialogActions, Alert
} from '@mui/material';
import { Edit, Delete, Add } from '@mui/icons-material';
import API from '../../api/axios';
import Loader from '../../components/common/Loader';

export default function Tags() {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [deleteId, setDeleteId] = useState(null);
  const [message, setMessage] = useState('');

  const fetchTags = async () => {
    try {
      const res = await API.get('/tags');
      setTags(res.data.data.tags);
    } catch (_) { /* ignore */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTags(); }, []);

  const handleSave = async () => {
    try {
      if (editing) {
        await API.put(`/tags/${editing.tag_id}`, form);
        setMessage('Tag updated');
      } else {
        await API.post('/tags', form);
        setMessage('Tag created');
      }
      setDialog(false);
      fetchTags();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to save');
    }
  };

  const handleDelete = async () => {
    try {
      await API.delete(`/tags/${deleteId}`);
      setMessage('Tag deleted');
      setDeleteId(null);
      fetchTags();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <Loader />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Tags</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setEditing(null); setForm({ name: '', description: '' }); setDialog(true); }}>
          Add Tag
        </Button>
      </Box>

      {message && <Alert severity={message.includes('fail') ? 'error' : 'success'} sx={{ mb: 2 }} onClose={() => setMessage('')}>{message}</Alert>}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Slug</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Posts</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {tags.map((tag) => (
              <TableRow key={tag.tag_id} hover>
                <TableCell sx={{ fontWeight: 500 }}>{tag.name}</TableCell>
                <TableCell>{tag.slug}</TableCell>
                <TableCell>{tag.description || '-'}</TableCell>
                <TableCell>{tag.post_count}</TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => { setEditing(tag); setForm({ name: tag.name, description: tag.description || '' }); setDialog(true); }}>
                    <Edit />
                  </IconButton>
                  <IconButton size="small" color="error" onClick={() => setDeleteId(tag.tag_id)}><Delete /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialog} onClose={() => setDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Edit Tag' : 'Create Tag'}</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Name" required sx={{ mt: 2, mb: 2 }}
            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextField fullWidth label="Description" multiline rows={3}
            value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Delete Tag</DialogTitle>
        <DialogContent>Are you sure?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
