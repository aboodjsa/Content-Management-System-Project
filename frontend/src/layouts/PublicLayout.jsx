import { Box } from '@mui/material';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';

export default function PublicLayout({ children }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <Box component="main" sx={{ flexGrow: 1 }}>
        {children}
      </Box>
      <Footer />
    </Box>
  );
}
