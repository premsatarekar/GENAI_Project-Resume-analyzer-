import { Navigate, Outlet } from 'react-router';
import FullPageLoader from '../components/FullPageLoader.jsx';
import { useAuth } from '../hooks/useAuth.js';

function GuestRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <FullPageLoader />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default GuestRoute;
