import { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { Container, Paper, Typography, TextField, Button, Alert, Box, Link } from '@mui/material';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '', first_name: '', last_name: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <Container maxWidth="xs" sx={{ py: 8 }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Alert severity="success" sx={{ mb: 2 }}>Registration successful!</Alert>
          <Button component={RouterLink} to="/login" variant="contained">Go to Login</Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="xs" sx={{ py: 8 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" align="center" gutterBottom>Register</Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Box component="form" onSubmit={handleSubmit}>
          <TextField fullWidth label="Username" required sx={{ mb: 2 }}
            value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          <TextField fullWidth label="Email" type="email" required sx={{ mb: 2 }}
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <TextField fullWidth label="Password" type="password" required sx={{ mb: 2 }}
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField fullWidth label="First Name" value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
            <TextField fullWidth label="Last Name" value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
          </Box>
          <Button fullWidth type="submit" variant="contained" disabled={loading} sx={{ mb: 2 }}>
            {loading ? 'Registering...' : 'Register'}
          </Button>
          <Typography variant="body2" align="center">
            Already have an account? <Link component={RouterLink} to="/login">Login</Link>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
}
