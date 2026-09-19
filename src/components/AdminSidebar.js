'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

export default function AdminSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      if (typeof window !== 'undefined') {
        window.sessionStorage.removeItem('isAdminLogged');
      }
      router.push('/admin');
    }
  };

  const isActive = (path) => pathname === path;

  const toggleSidebar = () => setIsOpen(!isOpen);
  const closeSidebar = () => setIsOpen(false);

  return (
    <>
      {/* Floating hamburger menu button for mobile admin */}
      <button 
        className="admin-mobile-toggle" 
        onClick={toggleSidebar}
        aria-label="Toggle Sidebar"
      >
        <i className={`fas ${isOpen ? 'fa-times' : 'fa-bars'}`}></i>
      </button>

      {/* Background overlay on mobile when sidebar is open */}
      {isOpen && (
        <div className="admin-sidebar-overlay" onClick={closeSidebar}></div>
      )}

      <aside className={`admin-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          Lic Paula Calvo
        </div>
        
        <nav className="sidebar-menu">
          <Link 
            href="/admin/dashboard" 
            className={`sidebar-item ${isActive('/admin/dashboard') ? 'active' : ''}`}
            onClick={closeSidebar}
          >
            <i className="fas fa-chart-line"></i>
            <span>Dashboard</span>
          </Link>
          
          <Link 
            href="/admin/turnos" 
            className={`sidebar-item ${isActive('/admin/turnos') ? 'active' : ''}`}
            onClick={closeSidebar}
          >
            <i className="far fa-calendar-check"></i>
            <span>Gestionar Turnos</span>
          </Link>
          
          <Link 
            href="/admin/pacientes" 
            className={`sidebar-item ${isActive('/admin/pacientes') || pathname.startsWith('/admin/pacientes/') ? 'active' : ''}`}
            onClick={closeSidebar}
          >
            <i className="fas fa-user-injured"></i>
            <span>Pacientes</span>
          </Link>
        </nav>
        
        <div className="sidebar-footer">
          <button 
            onClick={() => {
              closeSidebar();
              handleLogout();
            }}
            className="btn-secondary" 
            style={{ width: '100%', gap: '0.5rem', border: '1.5px solid var(--error)', color: 'var(--error)', background: 'none' }}
          >
            <i className="fas fa-sign-out-alt"></i>
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>
    </>
  );
}
