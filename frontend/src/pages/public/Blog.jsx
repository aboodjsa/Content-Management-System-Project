import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Container, Grid, Typography, Card, CardContent, TextField, MenuItem,
  Box, Chip, Pagination
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import API from '../../api/axios';
import Loader from '../../components/common/Loader';

export default function Blog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 });

  const page = parseInt(searchParams.get('page')) || 1;
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || '';

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await API.get('/categories');
        setCategories(res.data.data.categories);
      } catch (err) { console.error(err); }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      try {
        const params = { page, limit: 9 };
        if (search) params.search = search;
        if (category) params.category_id = category;
        if (sort) params.sort = sort;

        const res = await API.get('/posts', { params });
        setPosts(res.data.data.posts);
        setPagination(res.data.data.pagination);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchPosts();
  }, [page, search, category, sort]);

  const updateParams = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    if (key !== 'page') params.set('page', '1');
    setSearchParams(params);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h3" gutterBottom>Blog</Typography>

      <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
        <TextField size="small" label="Search" value={search}
          onChange={(e) => updateParams('search', e.target.value)}
          sx={{ minWidth: 200 }} />
        <TextField size="small" select label="Category" value={category}
          onChange={(e) => updateParams('category', e.target.value)}
          sx={{ minWidth: 150 }}>
          <MenuItem value="">All</MenuItem>
          {categories.map((cat) => (
            <MenuItem key={cat.category_id} value={cat.category_id}>{cat.name}</MenuItem>
          ))}
        </TextField>
        <TextField size="small" select label="Sort" value={sort}
          onChange={(e) => updateParams('sort', e.target.value)}
          sx={{ minWidth: 150 }}>
          <MenuItem value="">Newest</MenuItem>
          <MenuItem value="oldest">Oldest</MenuItem>
          <MenuItem value="popular">Most Popular</MenuItem>
          <MenuItem value="title">Title A-Z</MenuItem>
        </TextField>
      </Box>

      {loading ? <Loader /> : (
        <>
          {posts.length === 0 ? (
            <Typography variant="h6" color="text.secondary" align="center" sx={{ py: 8 }}>
              No articles found.
            </Typography>
          ) : (
            <Grid container spacing={3}>
              {posts.map((post) => (
                <Grid item xs={12} sm={6} md={4} key={post.post_id}>
                  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Box sx={{ mb: 1 }}>
                        {post.category_name && (
                          <Chip label={post.category_name} size="small" variant="outlined" sx={{ mr: 0.5 }} />
                        )}
                        <Chip label={post.status} size="small" color="primary" />
                      </Box>
                      <Typography variant="h6" component={RouterLink} to={`/blog/${post.slug}`}
                        sx={{ textDecoration: 'none', color: 'inherit', '&:hover': { color: 'primary.main' } }}>
                        {post.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {post.excerpt}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                        By {post.author_name} &middot; {post.reading_time} min read &middot; {post.view_count} views
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}

          {pagination.totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination count={pagination.totalPages} page={pagination.currentPage}
                onChange={(e, val) => updateParams('page', val.toString())} color="primary" />
            </Box>
          )}
        </>
      )}
    </Container>
  );
}
