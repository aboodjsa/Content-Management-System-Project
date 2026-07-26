import { Routes, Route } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import AdminLayout from '../layouts/AdminLayout';
import PrivateRoute from '../components/common/PrivateRoute';
import Home from '../pages/public/Home';
import Blog from '../pages/public/Blog';
import PostDetail from '../pages/public/PostDetail';
import Login from '../pages/public/Login';
import Register from '../pages/public/Register';
import Dashboard from '../pages/admin/Dashboard';
import Posts from '../pages/admin/Posts';
import PostEditor from '../pages/admin/PostEditor';
import Categories from '../pages/admin/Categories';
import Tags from '../pages/admin/Tags';
import Comments from '../pages/admin/Comments';
import MediaPage from '../pages/admin/Media';
import Users from '../pages/admin/Users';
import Profile from '../pages/admin/Profile';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
      <Route path="/blog" element={<PublicLayout><Blog /></PublicLayout>} />
      <Route path="/blog/:slug" element={<PublicLayout><PostDetail /></PublicLayout>} />
      <Route path="/login" element={<PublicLayout><Login /></PublicLayout>} />
      <Route path="/register" element={<PublicLayout><Register /></PublicLayout>} />

      {/* Admin routes */}
      <Route path="/admin" element={
        <PrivateRoute roles={['admin', 'editor', 'author', 'subscriber']}><AdminLayout><Dashboard /></AdminLayout></PrivateRoute>
      } />
      <Route path="/admin/posts" element={
        <PrivateRoute roles={['admin', 'editor', 'author']}><AdminLayout><Posts /></AdminLayout></PrivateRoute>
      } />
      <Route path="/admin/posts/new" element={
        <PrivateRoute roles={['admin', 'editor', 'author']}><AdminLayout><PostEditor /></AdminLayout></PrivateRoute>
      } />
      <Route path="/admin/posts/:id" element={
        <PrivateRoute roles={['admin', 'editor', 'author']}><AdminLayout><PostEditor /></AdminLayout></PrivateRoute>
      } />
      <Route path="/admin/categories" element={
        <PrivateRoute roles={['admin', 'editor']}><AdminLayout><Categories /></AdminLayout></PrivateRoute>
      } />
      <Route path="/admin/tags" element={
        <PrivateRoute roles={['admin', 'editor']}><AdminLayout><Tags /></AdminLayout></PrivateRoute>
      } />
      <Route path="/admin/comments" element={
        <PrivateRoute roles={['admin', 'editor']}><AdminLayout><Comments /></AdminLayout></PrivateRoute>
      } />
      <Route path="/admin/media" element={
        <PrivateRoute roles={['admin', 'editor', 'author']}><AdminLayout><MediaPage /></AdminLayout></PrivateRoute>
      } />
      <Route path="/admin/users" element={
        <PrivateRoute roles={['admin']}><AdminLayout><Users /></AdminLayout></PrivateRoute>
      } />
      <Route path="/admin/profile" element={
        <PrivateRoute roles={['admin', 'editor', 'author', 'subscriber']}><AdminLayout><Profile /></AdminLayout></PrivateRoute>
      } />
    </Routes>
  );
}
