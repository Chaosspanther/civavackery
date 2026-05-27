import React from 'react';
import {
  buildWhatsAppUrl,
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
} from '../constants/contact';
import { LOGO_FOOTER } from '../assets/brandLogos';
import './Footer.css';

const Footer = () => (
  <footer className="site-footer">
    <div className="footer-grid">
      <div className="footer-brand">
        <img
          src={LOGO_FOOTER}
          alt="Civa Bakery"
          className="footer-logo"
        />
        <p>
          Pastelería artesanal premium en Santiago. Tortas
          personalizadas para cada ocasión especial.
        </p>
      </div>
      <div className="footer-links">
        <h4>Navegación</h4>
        <a href="#inicio">Inicio</a>
        <a href="#catalogo">Catálogo</a>
        <a href="#suscribete">Ofertas y suscripción</a>
        <a href="#contacto">Contacto</a>
      </div>
      <div className="footer-social">
        <h4>Contacto</h4>
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        <a href={`tel:${CONTACT_PHONE_DISPLAY}`}>{CONTACT_PHONE_DISPLAY}</a>
        <h4 className="footer-social-sub">Síguenos</h4>
        <a
          href="https://instagram.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          Instagram @civabakery
        </a>
        <a
          href="https://facebook.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          Facebook Civa Bakery
        </a>
        <a
          href={buildWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp pedidos
        </a>
      </div>
    </div>
    <p className="footer-copy">© 2026 Civa Bakery. Todos los derechos reservados.</p>
  </footer>
);

export default Footer;
