import { useContext } from 'react';
import { AuthContext } from '@features/auth/hooks/useAuth';

interface CanProps {
  permission: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function Can({ permission, children, fallback = null }: CanProps) {
  const context = useContext(AuthContext);
  if (!context) return <>{fallback}</>;
  const { user } = context;

  if (!user) return <>{fallback}</>;

  const userPermissions = user.permissions ?? [];
  
  const hasPermission = userPermissions.includes(permission) ||
    userPermissions.includes(`${permission}:own`) ||
    userPermissions.includes('*') ||
    (permission.includes(':') && userPermissions.includes(permission.split(':')[0] + ':*'));

  return hasPermission ? <>{children}</> : <>{fallback}</>;
}
