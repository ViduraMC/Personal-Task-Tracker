import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * A wrapper component for protected routes.
 * Redirects unauthenticated users to the Login page.
 */
export default function ProtectedRoute() {
    const { isAuthenticated } = useAuth(); // In real app, might want to check loading state too

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}
