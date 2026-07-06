import Link from 'next/link';

export default function Footer() {
  return (
    <footer>
      <div className="footer-content">
        <div className="footer-logo">Lic Paula Calvo</div>
        
        <div className="footer-links">
          <Link href="/#home">Home</Link>
          <Link href="/#servicios">Servicios</Link>
          <Link href="/#sobre-mi">Sobre Mí</Link>
          <Link href="/#contacto">Contacto</Link>
        </div>
        
        <div className="footer-social">
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" title="Instagram">
            <i className="fab fa-instagram"></i>
          </a>
          <a href="https://wa.me/5492984636790" target="_blank" rel="noopener noreferrer" title="WhatsApp">
            <i className="fab fa-whatsapp"></i>
          </a>
        </div>
      </div>
      <p>&copy; {new Date().getFullYear()} Lic Paula Calvo. Todos los derechos reservados. Kinesiología & Fisioterapia.</p>
    </footer>
  );
}
