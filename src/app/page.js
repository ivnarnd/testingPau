'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function Home() {
  useEffect(() => {
    // Scroll animations using Intersection Observer
    const animatedElements = document.querySelectorAll('.scroll-anim');
    
    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.15
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target); // Stop observing once animated
        }
      });
    }, observerOptions);

    animatedElements.forEach(el => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Navbar />
      
      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="hero-content">
          <h1>Recupera tu Movimiento, Mejora tu Vida</h1>
          <p>Tratamientos personalizados de kinesiología y rehabilitación física para ayudarte a superar el dolor y alcanzar tu máximo potencial de bienestar.</p>
          <Link href="/turnos" className="btn-primary">
            Comienza tu recuperación hoy <i className="fas fa-arrow-right"></i>
          </Link>
        </div>
        <div className="hero-image">
          <div className="hero-overlay"></div>
        </div>
      </section>

      {/* Services Section */}
      <section className="services" id="servicios">
        <h2 className="section-title">Mis Servicios</h2>
        <p className="section-subtitle">Soluciones integrales para tu salud física y rehabilitación</p>
        
        <div className="services-grid">
          <div className="service-card scroll-anim">
            <i className="fas fa-hands-holding-circle service-icon"></i>
            <h3>DLM</h3>
            <p>El drenaje linfático manual es una técnica del ámbito de la kinesiología que consiste en estimular el sistema linfático mediante una serie de presiones o tensiones sobre la piel.</p>
          </div>
          
          <div className="service-card scroll-anim">
            <i className="fa-solid fa-hand-holding-heart service-icon"></i>
            <h3>MEP Beauty</h3>
            <p>Tratamiento en el cual se aplica una corriente microgalvánica con una aguja pequeña de acupuntura, desencadenando una respuesta inflamatoria en el tejido de la piel y generando colágeno.</p>
          </div>
          
          <div className="service-card scroll-anim">
            <i className="fas fa-dumbbell service-icon"></i>
            <h3>MEP Sport</h3>
            <p>Es una técnica que utiliza una corriente galvánica (continua) que se aplica de manera percutánea (con una aguja de acupuntura). Se puede recurrir a ella en caso de lesión muscular, tendinosa y/o ligamentaria, en cualquiera de sus estadios: agudo, subagudo o crónico.</p>
          </div>
          
          <div className="service-card scroll-anim">
            <i className="fas fa-bone service-icon"></i>
            <h3>Rehabilitación Traumatológica</h3>
            <p>Tratamiento post-operatorio y recuperación funcional tras fracturas, esguinces, luxaciones o cirugías ortopédicas.</p>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="about" id="sobre-mi">
        <div className="about-image scroll-anim"></div>
        <div className="about-content scroll-anim">
          <h2>Comprometida con tu Bienestar</h2>
          <p>Con más de 10 años de experiencia clínica, mi enfoque se basa en tratamientos personalizados y basados en la evidencia científica más reciente.</p>
          <p>No solo tratamos los síntomas, sino que buscamos la causa raíz de tu dolor para asegurar una recuperación a largo plazo. Nuestro ambiente cálido y profesional está diseñado para que te sientas cómodo durante cada etapa de tu rehabilitación.</p>
          <Link href="/turnos" className="btn-primary">
            Reservar un turno
          </Link>
        </div>
      </section>

      {/* Contact Section */}
      <section className="services" id="contacto" style={{ backgroundColor: 'var(--bg-color)' }}>
        <h2 className="section-title">Contacto</h2>
        <p className="section-subtitle">Estoy aquí para ayudarte</p>
        
        <div className="services-grid">
          <div className="service-card scroll-anim" style={{ backgroundColor: 'var(--white)' }}>
            <i className="fas fa-map-marker-alt service-icon"></i>
            <h3>Ubicación</h3>
            <p>Av. Roca, 1047 1 Piso</p>
            <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>General Roca, Río Negro</p>
          </div>
          
          <div className="service-card scroll-anim" style={{ backgroundColor: 'var(--white)' }}>
            <i className="fas fa-phone service-icon"></i>
            <h3>Teléfono</h3>
            <p>+54 9 298 463-6790</p>
            <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>Lunes a Viernes de 8:00 a 19:00 hs</p>
          </div>
          
          <div className="service-card scroll-anim" style={{ backgroundColor: 'var(--white)' }}>
            <i className="fas fa-envelope service-icon"></i>
            <h3>Email</h3>
            <p>licpaulacalvo@gmail.com</p>
            <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>Escríbeme por consultas generales</p>
          </div>
        </div>
      </section>
    </>
  );
}
