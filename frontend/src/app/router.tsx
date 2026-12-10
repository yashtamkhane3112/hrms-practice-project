import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { Layout } from '@shared/components/Layout/Layout';
import { ProtectedRoute } from '@features/auth/components/ProtectedRoute';
import { LoadingSpinner } from '@shared/components/LoadingSpinner';

const LoginPage = lazy(() => import('../features/auth/pages/LoginPage').then(m => ({ default: m.LoginPage })));
const DashboardPage = lazy(() => import('../features/dashboard/pages/DashboardPage').then(m => ({ default: m.DashboardPage })));
const EmployeesPage = lazy(() => import('../features/employees/pages/EmployeesPage').then(m => ({ default: m.EmployeesPage })));
const DepartmentsPage = lazy(() => import('../features/departments/pages/DepartmentsPage').then(m => ({ default: m.DepartmentsPage })));
const AttendancePage = lazy(() => import('../features/attendance/pages/AttendancePage').then(m => ({ default: m.AttendancePage })));
const LeavesPage = lazy(() => import('../features/leaves/pages/LeavesPage').then(m => ({ default: m.LeavesPage })));
const RbacPage = lazy(() => import('../features/rbac/pages/RbacPage').then(m => ({ default: m.RbacPage })));
const PracticeLabPage = lazy(() => import('../practice-lab/PracticeLab.jsx'));

function LoadingFallback() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
      <LoadingSpinner size="lg" />
    </div>
  );
}

function SuspenseWrapper({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<LoadingFallback />}>{children}</Suspense>;
}

function PublicLayout({ children }: { children: React.ReactNode }) {
  return <div className="public-layout">{children}</div>;
}

function PrivateLayout() {
  return <Layout />;
}

function PracticeLayout() {
  return (
    <div className="lab-layout">
      <SuspenseWrapper>
        <Outlet />
      </SuspenseWrapper>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/app/dashboard" replace />,
  },
  {
    path: '/login',
    element: <PublicLayout><LoginPage /></PublicLayout>,
  },
  {
    element: <ProtectedRoute><PrivateLayout /></ProtectedRoute>,
    children: [
      { path: 'app/dashboard', element: <DashboardPage /> },
      { path: 'app/employees', element: <EmployeesPage /> },
      { path: 'app/departments', element: <DepartmentsPage /> },
      { path: 'app/attendance', element: <AttendancePage /> },
      { path: 'app/leaves', element: <LeavesPage /> },
      { path: 'app/rbac', element: <RbacPage /> },
    ],
  },
  {
    element: <ProtectedRoute><PracticeLayout /></ProtectedRoute>,
    children: [
      { path: 'lab/*', element: <PracticeLabPage /> },
    ],
  },
  {
    path: '*',
    element: <div style={{ padding: '40px', textAlign: 'center' }}>
      <h1>404 - Page Not Found</h1>
      <p>The page you're looking for doesn't exist.</p>
    </div>,
  },
]);
