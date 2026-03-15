import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store'

export function GuestRoute() {
  const { token } = useAuthStore()
  if (token) return <Navigate to="/chat" replace />
  return <Outlet />
}
