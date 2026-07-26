import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container, Typography, Box, Chip, Avatar, Divider, TextField, Button,
  Card, CardContent, Alert
} from '@mui/material';
import API from '../../api/axios';
import Loader from '../../components/common/Loader';
import { useAuth } from '../../context/AuthContext';

export default function PostDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [commentError, setCommentError] = useState('');

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await API.get(`/posts/slug/${slug}`);
        setPost(res.data.data.post);
      } catch (err) {
        navigate('/blog');
        return;
      }
      setLoading(false);
    };
    fetchPost();
  }, [slug, navigate]);

  useEffect(() => {
    if (!post) return;
    const fetchComments = async () => {
      try {
        const res = await API.get(`/comments/post/${post.post_id}`, { params: { limit: 50 } });
        setComments(res.data.data.comments);
      } catch (err) { /* ignore */ }
    };
    fetchComments();
  }, [post]);

  const handleComment = async () => {
    if (!newComment.trim()) return;
    setCommentError('');
    try {
      const res = await API.post(`/comments/post/${post.post_id}`, { content: newComment });
      setComments((prev) => [res.data.data.comment, ...prev]);
      setNewComment('');
    } catch (err) {
      setCommentError(err.response?.data?.message || 'Failed to post comment');
    }
  };

  if (loading) return <Loader />;
  if (!post) return null;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="overline" color="text.secondary">
        {post.category_name}
      </Typography>
      <Typography variant="h3" gutterBottom>{post.title}</Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Avatar sx={{ bgcolor: 'primary.main' }}>{post.author_name?.[0]}</Avatar>
        <Box>
          <Typography variant="body2">{post.author_name}</Typography>
          <Typography variant="caption" color="text.secondary">
            {new Date(post.published_at || post.created_at).toLocaleDateString()} &middot; {post.reading_time} min read
          </Typography>
        </Box>
      </Box>

      <Box sx={{ mb: 3 }}>
        {post.tags?.map((tag) => (
          <Chip key={tag.tag_id} label={tag.name} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
        ))}
      </Box>

      <Typography variant="body1" sx={{ mb: 4, lineHeight: 1.8 }}>
        {post.excerpt}
      </Typography>

      <div dangerouslySetInnerHTML={{ __html: post.content }} />

      <Divider sx={{ my: 4 }} />

      <Box sx={{ display: 'flex', gap: 2, mb: 4 }}>
        <Chip label={`${post.view_count} views`} variant="outlined" />
        <Chip label={`${comments.length} comments`} variant="outlined" />
      </Box>

      <Typography variant="h5" gutterBottom>Comments</Typography>

      {user ? (
        <Box sx={{ mb: 3 }}>
          <TextField fullWidth multiline rows={3} placeholder="Write a comment..."
            value={newComment} onChange={(e) => setNewComment(e.target.value)} />
          {commentError && <Alert severity="error" sx={{ mt: 1 }}>{commentError}</Alert>}
          <Button variant="contained" sx={{ mt: 1 }} onClick={handleComment}>Post Comment</Button>
        </Box>
      ) : (
        <Alert severity="info" sx={{ mb: 3 }}>
          <Button component="a" href="/login">Login</Button> to leave a comment.
        </Alert>
      )}

      {comments.length === 0 ? (
        <Typography color="text.secondary">No comments yet.</Typography>
      ) : (
        comments.map((comment) => (
          <Card key={comment.comment_id} sx={{ mb: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <Avatar sx={{ width: 28, height: 28, fontSize: 12 }}>
                  {comment.username?.[0]?.toUpperCase()}
                </Avatar>
                <Typography variant="body2" fontWeight={500}>{comment.username}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {new Date(comment.created_at).toLocaleDateString()}
                </Typography>
              </Box>
              <Typography variant="body2">{comment.content}</Typography>
            </CardContent>
          </Card>
        ))
      )}
    </Container>
  );
}
