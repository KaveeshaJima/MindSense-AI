import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Extends the ProtectedRoute pattern (logged-in check) with a role check.
// This is a UX safeguard only — a non-admin poking at /admin directly gets
// redirected before the page ever fires its admin API calls (which would
// just 403 anyway). The real security boundary is the backend's
// .requestMatchers("/api/admin/**").hasRole("ADMIN") rule.
export default function AdminRoute() {
  const { isAuthenticated, user } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (user?.role !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
