import { Outlet } from 'react-router-dom';
import { Suspense } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';
import { LoadingSpinner } from '../LoadingSpinner';

function LoadingFallback() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
      <LoadingSpinner size="lg" />
    </div>
  );
}

export function Layout() {
  return (
    <div className="app-layout">
      <Header />
      <div className="layout-body">
        <Sidebar />
        <main className="main-content" role="main">
          <Suspense fallback={<LoadingFallback />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <Footer />
    </div>
  );
}
