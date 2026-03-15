import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '@/components/layout'
import {
  LoginPage,
  RegisterPage,
  OtpPage,
  ChatPage,
  ProfilePage,
  NotFoundPage,
} from '@/pages'
import { ProtectedRoute } from './ProtectedRoute'
import { GuestRoute } from './GuestRoute'

export const router = createBrowserRouter([
  // ─── Guest Routes (redirect to /chat if already logged in) ─────────────────
  {
    element: <GuestRoute />,
    children: [
      { path: '/login',      element: <LoginPage /> },
      { path: '/register',   element: <RegisterPage /> },
      { path: '/verify-otp', element: <OtpPage /> },
      { path: '/otp-login',  element: <OtpPage /> },
    ],
  },

  // ─── Protected Routes (redirect to /login if not logged in) ────────────────
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/chat',    element: <ChatPage /> },
          { path: '/profile', element: <ProfilePage /> },
        ],
      },
    ],
  },

  // ─── Default redirects ──────────────────────────────────────────────────────
  { path: '/',  element: <Navigate to="/chat" replace /> },
  { path: '*',  element: <NotFoundPage /> },
])
