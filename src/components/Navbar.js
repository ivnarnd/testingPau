'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={scrolled ? 'header scrolled' : 'header'} id="header">
      <Link href="/" className="logo">
        Lic Paula Calvo
      </Link>
      
      <nav className={`nav-links ${mobileMenuOpen ? 'active' : ''}`} id="nav-links">
        <Link href="/#home" onClick={() => setMobileMenuOpen(false)}>Home</Link>
        <Link href="/#servicios" onClick={() => setMobileMenuOpen(false)}>Servicios</Link>
        <Link href="/#sobre-mi" onClick={() => setMobileMenuOpen(false)}>Sobre Mí</Link>
        <Link href="/#contacto" onClick={() => setMobileMenuOpen(false)}>Contacto</Link>
        <Link href="/turnos" className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} onClick={() => setMobileMenuOpen(false)}>
          <i className="far fa-calendar-alt"></i> Sacar Turno
        </Link>
        <Link href="/admin" className="btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} onClick={() => setMobileMenuOpen(false)}>
          <i className="fas fa-user-md"></i> Panel Admin
        </Link>
      </nav>

      <div 
        className="mobile-menu-btn" 
        id="mobile-menu-btn" 
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      >
        <i className={`fas ${mobileMenuOpen ? 'fa-times' : 'fa-bars'}`}></i>
      </div>
    </header>
  );
}
