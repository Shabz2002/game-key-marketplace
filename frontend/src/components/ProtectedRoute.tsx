import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth-context'

// Pages inside this route are only for signed-in users
export default function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <p className="py-10 text-center text-brand-muted">Loading...</p>
  }

  if (!user) {
    // We remember where the user wanted to go, to send them back after login
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }

  return <Outlet />
}