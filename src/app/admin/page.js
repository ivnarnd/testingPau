'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminLoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    // Check if already logged in
    if (typeof window !== 'undefined') {
      const logged = window.sessionStorage.getItem('isAdminLogged');
      if (logged === 'true') {
        router.push('/admin/dashboard');
      }
    }
  }, [router]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password === 'paula2026') {
      window.sessionStorage.setItem('isAdminLogged', 'true');
      router.push('/admin/dashboard');
    } else {
      setError('Contraseña incorrecta. Inténtalo de nuevo.');
    }
  };

  return (
    <div className="admin-login-container">
      <div className="login-card">
        <Link href="/" style={{ display: 'inline-block', marginBottom: '1.5rem', fontSize: '0.9rem', color: 'var(--secondary)', fontWeight: 600 }}>
          <i className="fas fa-arrow-left"></i> Volver al sitio
        </Link>
        <h1 className="login-logo">Lic Paula Calvo</h1>
        <p className="login-subtitle">Panel de Control Profesional</p>
        
        {error && (
          <div style={{ backgroundColor: 'rgba(230, 57, 70, 0.1)', color: 'var(--error)', padding: '0.75rem', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '1.5rem', fontWeight: 600 }}>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ textAlign: 'left' }}>
            <label htmlFor="password">Contraseña de Acceso</label>
            <input
              type="password"
              id="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              required
              autoFocus
            />
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', textAlign: 'center' }}>
              Pista para demostración: <strong>paula2026</strong>
            </p>
          </div>
          
          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
            Ingresar al Panel <i className="fas fa-sign-in-alt"></i>
          </button>
        </form>
      </div>
    </div>
  );
}
