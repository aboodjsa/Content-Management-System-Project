import { useState, useEffect } from 'react';
import { Container, Grid, Typography, Box, Card, CardContent, CardMedia, Chip, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import API from '../../api/axios';
import Loader from '../../components/common/Loader';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featRes, recentRes] = await Promise.all([
          API.get('/posts', { params: { featured: true, limit: 3 } }),
          API.get('/posts', { params: { limit: 6 } })
        ]);
        setFeatured(featRes.data.data.posts);
        setRecent(recentRes.data.data.posts);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Loader />;

  return (
    <Box>
      <Box sx={{ bgcolor: 'primary.main', color: 'white', py: 8, textAlign: 'center' }}>
        <Container maxWidth="md">
          <Typography variant="h2" gutterBottom>Welcome to EduCMS</Typography>
          <Typography variant="h5" sx={{ mb: 4, opacity: 0.9 }}>
            A comprehensive content management system for educational institutions
          </Typography>
          <Button component={RouterLink} to="/blog" variant="contained" color="secondary" size="large">
            Explore Articles
          </Button>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 6 }}>
        {featured.length > 0 && (
          <Box sx={{ mb: 6 }}>
            <Typography variant="h4" gutterBottom>Featured Articles</Typography>
            <Grid container spacing={3}>
              {featured.map((post) => (
                <Grid item xs={12} md={4} key={post.post_id}>
                  <Card>
                    {post.featured_image && (
                      <CardMedia component="img" height="180" image={post.featured_image} alt={post.title} />
                    )}
                    <CardContent>
                      <Chip label={post.status} size="small" color="primary" sx={{ mb: 1 }} />
                      <Typography variant="h6" component={RouterLink} to={`/blog/${post.slug}`}
                        sx={{ textDecoration: 'none', color: 'inherit', '&:hover': { color: 'primary.main' } }}>
                        {post.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {post.excerpt}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        <Typography variant="h4" gutterBottom>Recent Articles</Typography>
        <Grid container spacing={3}>
          {recent.map((post) => (
            <Grid item xs={12} sm={6} md={4} key={post.post_id}>
              <Card>
                <CardContent>
                  <Typography variant="overline" color="text.secondary">
                    {post.category_name}
                  </Typography>
                  <Typography variant="h6" component={RouterLink} to={`/blog/${post.slug}`}
                    sx={{ textDecoration: 'none', color: 'inherit', display: 'block', '&:hover': { color: 'primary.main' } }}>
                    {post.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {post.excerpt}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                    By {post.author_name} &middot; {post.reading_time} min read
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
