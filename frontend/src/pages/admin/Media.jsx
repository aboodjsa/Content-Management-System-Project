import { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Grid, Paper, IconButton, TextField, Dialog,
  DialogTitle, DialogContent, DialogActions, Card, CardMedia, CardContent,
  CardActions, Alert, Chip, LinearProgress
} from '@mui/material';
import { Delete, CloudUpload } from '@mui/icons-material';
import API from '../../api/axios';
import Loader from '../../components/common/Loader';

export default function MediaPage() {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [message, setMessage] = useState('');

  const fetchMedia = async () => {
    try {
      const res = await API.get('/media', { params: { limit: 50 } });
      setMedia(res.data.data.media);
    } catch (_) { /* ignore */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchMedia(); }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      await API.post('/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMessage('File uploaded');
      fetchMedia();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async () => {
    try {
      await API.delete(`/media/${deleteId}`);
      setMessage('Media deleted');
      setDeleteId(null);
      fetchMedia();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <Loader />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Media Library</Typography>
        <Button variant="contained" component="label" startIcon={<CloudUpload />}>
          Upload File
          <input type="file" hidden onChange={handleUpload} />
        </Button>
      </Box>

      {uploading && <LinearProgress sx={{ mb: 2 }} />}
      {message && <Alert severity={message.includes('fail') ? 'error' : 'success'} sx={{ mb: 2 }} onClose={() => setMessage('')}>{message}</Alert>}

      <Grid container spacing={2}>
        {media.map((item) => (
          <Grid item xs={6} sm={4} md={3} key={item.media_id}>
            <Card>
              {item.file_type === 'image' ? (
                <CardMedia component="img" height="140"
                  image={`${import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'http://localhost:5000'}${item.file_path}`} alt={item.alt_text || item.original_name} />
              ) : (
                <CardContent sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="body2">{item.mime_type}</Typography>
                </CardContent>
              )}
              <CardContent sx={{ py: 1 }}>
                <Typography variant="caption" noWrap sx={{ display: 'block' }}>
                  {item.original_name}
                </Typography>
                <Chip label={item.file_type} size="small" variant="outlined" sx={{ mt: 0.5 }} />
              </CardContent>
              <CardActions>
                <IconButton size="small" color="error" onClick={() => setDeleteId(item.media_id)}>
                  <Delete fontSize="small" />
                </IconButton>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Delete Media</DialogTitle>
        <DialogContent>Are you sure?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
