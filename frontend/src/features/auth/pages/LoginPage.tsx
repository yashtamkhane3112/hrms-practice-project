import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useLocation } from 'react-router-dom';
import { getApiErrorMessage } from '@shared/utils/apiError';
import { useAuth } from '../hooks/useAuth';
import { Button } from '@shared/components/Button';
import { Input } from '@shared/components/Input';
import { LoadingSpinner } from '@shared/components/LoadingSpinner';
import toast from 'react-hot-toast';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const intended = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? null;

  const landingPathFor = (permissions: string[]) => {
    const has = (permission: string) =>
      permissions.includes(permission) ||
      permissions.includes(`${permission}:own`) ||
      permissions.includes('*') ||
      permissions.includes(`${permission.split(':')[0]}:*`);
    if (has('dashboard:view')) return '/app/dashboard';
    if (has('leave:view') || permissions.includes('leave:apply')) return '/app/leaves';
    if (has('attendance:view')) return '/app/attendance';
    if (has('employee:view')) return '/app/employees';
    if (has('department:view')) return '/app/departments';
    return '/app/dashboard';
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur'
  });

  async function onSubmit(data: LoginFormData) {
    setLoading(true);
    setError('');
    try {
      const loggedInUser = await login(data);
      reset(); // Clear form after successful login
      navigate(intended ?? landingPathFor(loggedInUser.permissions), { replace: true }); // replace: true prevents back-button to login
    } catch (err: unknown) {
      const message = getApiErrorMessage(err, 'Login failed. Please try again.');
      setError(message);
      toast.error(message); // Also show as toast notification
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <h1>HRMS</h1>
          <p className="login-subtitle">Sign in to access your dashboard</p>
        </div>

        {error && <div className="login-error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <Input
              id="email"
              type="email"
              placeholder="admin@hrms.local"
              {...register('email')}
              error={errors.email?.message}
              autoComplete="email"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              {...register('password')}
              error={errors.password?.message}
              autoComplete="current-password"
              disabled={loading}
            />
          </div>

          <Button type="submit" className="login-btn" loading={loading} disabled={loading}>
            {loading ? <> <LoadingSpinner size="sm" /> Signing in... </> : 'Sign In'}
          </Button>
        </form>

        <div className="login-hints">
          <h3>Demo Accounts</h3>
          <ul>
            <li><strong>Admin:</strong> admin@hrms.local / admin123</li>
            <li><strong>Manager:</strong> manager@hrms.local / manager123</li>
            <li><strong>Employee:</strong> employee@hrms.local / employee123</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
