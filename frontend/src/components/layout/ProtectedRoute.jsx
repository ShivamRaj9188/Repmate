import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

// AuthProvider renders nothing until the saved session is read, so there is no loading state here.
export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? children : <Navigate to="/login" replace />
}
