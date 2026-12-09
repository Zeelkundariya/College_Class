import React, { useState } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';
import { AdminSidebar } from '../components/admin/AdminSidebar';

export const AdminLayout: React.FC = () => {
  const { isAuthenticated, isLoading } = useAdminAuth();
  const location = useLocation();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: '#FAF7F2',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'var(--font-mono)',
          color: '#78716C',
          fontSize: '13px',
          gap: '12px',
        }}
      >
        <div
          style={{
            width: '28px',
            height: '28px',
            border: '2px solid #E7E5E4',
            borderTopColor: '#EA580C',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }}
        />
        <span>SYNCHRONIZING EXECUTIVE COMMAND TELEMETRY...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/pixelmasters/login" state={{ from: location }} replace />;
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#FAF7F2',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Mobile Top Bar (Only visible on small screens) */}
      <div
        className="admin-mobile-topbar"
        style={{
          height: '56px',
          background: '#FAF7F2',
          borderBottom: '1px solid #EAE5DC',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          position: 'sticky',
          top: 0,
          zIndex: 990,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <img src="/pixelrush_logo.png" alt="Logo" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '14px', color: '#1C1917' }}>
            PixelRush // ADMIN
          </span>
        </div>

        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          style={{
            background: 'transparent',
            border: '1px solid #E5E0D8',
            borderRadius: '6px',
            padding: '6px 10px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            fontWeight: 700,
            color: '#44403C',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
          MENU
        </button>
      </div>

      {/* Main Sidebar */}
      <AdminSidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div
        className="admin-main-wrapper"
        style={{
          flex: 1,
          marginLeft: '260px',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
        }}
      >
        <main
          className="admin-main-content"
          style={{
            flex: 1,
            padding: '32px 40px',
            maxWidth: '1440px',
            width: '100%',
            boxSizing: 'border-box',
            margin: '0 auto',
          }}
        >
          <Outlet />
        </main>
      </div>

      {/* Responsive CSS styles for Sidebar Drawer and Layout */}
      <style>{`
        @media (max-width: 900px) {
          .admin-sidebar-desktop {
            transform: translateX(-100%) !important;
          }
          .admin-sidebar-mobile-open {
            transform: translateX(0) !important;
          }
          .admin-main-wrapper {
            margin-left: 0 !important;
            width: 100% !important;
          }
          .admin-mobile-topbar {
            display: flex !important;
          }
          .admin-main-content {
            padding: 20px 16px !important;
          }
        }
        @media (max-width: 480px) {
          .admin-main-content {
            padding: 16px 12px !important;
          }
        }
        @media (min-width: 901px) {
          .admin-mobile-topbar {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};
