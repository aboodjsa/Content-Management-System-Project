import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Typography, TextField, Button, MenuItem, Grid, Paper,
  Alert, Chip, FormControlLabel, Switch
} from '@mui/material';
import API from '../../api/axios';
import Loader from '../../components/common/Loader';

export default function PostEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';

  const [form, setForm] = useState({
    title: '', content: '', excerpt: '', category_id: '', status: 'draft',
    meta_title: '', meta_description: '', meta_keywords: '',
    is_featured: false, allow_comments: true
  });
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, tagRes] = await Promise.all([
          API.get('/categories'),
          API.get('/tags')
        ]);
        setCategories(catRes.data.data.categories);
        setTags(tagRes.data.data.tags);
      } catch (_) { /* ignore */ }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (!isNew) {
      const fetchPost = async () => {
        try {
          const res = await API.get(`/posts/${id}`);
          const post = res.data.data.post;
          setForm({
            title: post.title, content: post.content, excerpt: post.excerpt || '',
            category_id: post.category_id || '', status: post.status,
            meta_title: post.meta_title || '', meta_description: post.meta_description || '',
            meta_keywords: post.meta_keywords || '',
            is_featured: post.is_featured, allow_comments: post.allow_comments
          });
          setSelectedTags(post.tags?.map((t) => t.tag_id) || []);
        } catch (_) { navigate('/admin/posts'); }
        finally { setLoading(false); }
      };
      fetchPost();
    }
  }, [id, isNew, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const payload = { ...form };
      if (payload.category_id === '') payload.category_id = null;

      let res;
      if (isNew) {
        res = await API.post('/posts', { ...payload, tags: selectedTags });
      } else {
        await API.put(`/posts/${id}`, { ...payload, tags: selectedTags });
      }
      navigate('/admin/posts');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save post');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>{isNew ? 'New Post' : 'Edit Post'}</Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Box component="form" onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3 }}>
              <TextField fullWidth label="Title" required sx={{ mb: 2 }}
                value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <TextField fullWidth label="Content" multiline rows={15} required sx={{ mb: 2, fontFamily: 'monospace' }}
                value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
              <TextField fullWidth label="Excerpt" multiline rows={3} sx={{ mb: 2 }}
                value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
            </Paper>
          </Grid>

          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>Publish</Typography>
              <TextField fullWidth select label="Status" sx={{ mb: 2 }} value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <MenuItem value="draft">Draft</MenuItem>
                <MenuItem value="published">Published</MenuItem>
                <MenuItem value="archived">Archived</MenuItem>
              </TextField>
              <FormControlLabel control={<Switch checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />} label="Featured" sx={{ mb: 1, display: 'block' }} />
              <FormControlLabel control={<Switch checked={form.allow_comments}
                onChange={(e) => setForm({ ...form, allow_comments: e.target.checked })} />} label="Allow Comments" sx={{ mb: 2, display: 'block' }} />
              <Button fullWidth type="submit" variant="contained" disabled={saving}>
                {saving ? 'Saving...' : (isNew ? 'Create Post' : 'Update Post')}
              </Button>
            </Paper>

            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>Category</Typography>
              <TextField fullWidth select label="Category" value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                <MenuItem value="">None</MenuItem>
                {categories.map((cat) => (
                  <MenuItem key={cat.category_id} value={cat.category_id}>{cat.name}</MenuItem>
                ))}
              </TextField>
            </Paper>

            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>Tags</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {tags.map((tag) => (
                  <Chip key={tag.tag_id} label={tag.name} size="small"
                    color={selectedTags.includes(tag.tag_id) ? 'primary' : 'default'}
                    onClick={() => setSelectedTags((prev) =>
                      prev.includes(tag.tag_id) ? prev.filter((t) => t !== tag.tag_id) : [...prev, tag.tag_id]
                    )} />
                ))}
              </Box>
            </Paper>

            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>SEO</Typography>
              <TextField fullWidth label="Meta Title" size="small" sx={{ mb: 2 }}
                value={form.meta_title} onChange={(e) => setForm({ ...form, meta_title: e.target.value })} />
              <TextField fullWidth label="Meta Description" multiline rows={2} size="small" sx={{ mb: 2 }}
                value={form.meta_description} onChange={(e) => setForm({ ...form, meta_description: e.target.value })} />
              <TextField fullWidth label="Meta Keywords" size="small"
                value={form.meta_keywords} onChange={(e) => setForm({ ...form, meta_keywords: e.target.value })} />
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}
