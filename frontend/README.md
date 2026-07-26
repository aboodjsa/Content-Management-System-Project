# EduCMS Frontend

React + Vite + Material-UI frontend for the Educational Content Management System.

## Setup

```bash
npm install
npm run dev        # Start dev server on :5173
npm run build      # Production build to dist/
npm run preview    # Preview production build
```

## Environment

Create `.env`:

```
VITE_API_URL=http://localhost:5000/api/v1
```

## Folder Structure

```
src/
├── api/           # Axios client with JWT interceptor
├── components/    # Header, Footer, Sidebar, Loader, PrivateRoute
├── context/       # AuthContext (login, register, logout, profile)
├── layouts/       # PublicLayout and AdminLayout
├── pages/         # public/ (Home, Blog, PostDetail, Login, Register)
│                  # admin/ (Dashboard, Posts, PostEditor, Categories,
│                  #         Tags, Comments, Media, Users, Profile)
├── routes/        # AppRoutes with public and protected admin routes
└── theme/         # MUI theme customization
```
