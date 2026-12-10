import { useContext } from 'react';
import { AuthContext } from '@features/auth/hooks/useAuth';
import { Navigate, useLocation } from 'react-router-dom';
import { LoadingSpinner } from '@shared/components/LoadingSpinner';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const context = useContext(AuthContext);
  const location = useLocation();

  if (!context) {
    return <Navigate to="/login" replace />;
  }
  const { user, loading } = context;

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
