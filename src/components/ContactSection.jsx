import React from 'react';
import {
  MSG_CONTACT_TITLE,
  MSG_CONTACT_SUBTITLE,
  BUSINESS_ADDRESS,
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  MAP_EMBED_URL,
  MAP_LINK_URL,
  buildWhatsAppUrl,
} from '../constants/contact';
import './ContactSection.css';

const ContactSection = () => (
  <section id="contacto" className="contact-section">
    <div className="contact-header">
      <h2>{MSG_CONTACT_TITLE}</h2>
      <p>{MSG_CONTACT_SUBTITLE}</p>
    </div>

    <div className="contact-layout glass">
      <div className="contact-map-wrap">
        <iframe
          title={`Ubicación Civa Bakery — ${BUSINESS_ADDRESS}`}
          src={MAP_EMBED_URL}
          className="contact-map"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
        <a
          href={MAP_LINK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="map-open-link"
        >
          Abrir en Google Maps
        </a>
      </div>

      <div className="contact-details">
        <h3>Ubicación</h3>
        <p className="contact-address">{BUSINESS_ADDRESS}</p>

        <h3>Datos de contacto</h3>
        <ul className="contact-list">
          <li>
            <span className="contact-label">Email</span>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </li>
          <li>
            <span className="contact-label">Fono</span>
            <a href={`tel:${CONTACT_PHONE_DISPLAY}`}>
              {CONTACT_PHONE_DISPLAY}
            </a>
          </li>
          <li>
            <span className="contact-label">WhatsApp</span>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
            >
              {CONTACT_PHONE_DISPLAY}
            </a>
          </li>
        </ul>
      </div>
    </div>
  </section>
);

export default ContactSection;
