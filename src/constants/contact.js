/**
 * Contacto y canales de atención.
 * WhatsApp: código país + número, sin + ni espacios (ej. Chile 569XXXXXXXX).
 */

export const WHATSAPP_PHONE = '56936457462';

export const CONTACT_EMAIL = 'matiassalazar.1111@gmail.com';

export const CONTACT_PHONE_DISPLAY = '+56936457462';

export const BUSINESS_STREET = 'Kivi 770';

export const BUSINESS_COMMUNE = 'Maipú';

export const BUSINESS_CITY = 'Santiago de Chile';

export const BUSINESS_ADDRESS =
  `${BUSINESS_STREET}, comuna ${BUSINESS_COMMUNE}, ${BUSINESS_CITY}`;

export const MAP_EMBED_URL =
  'https://maps.google.com/maps?q=Kivi+770,+Maip%C3%BA,+Santiago,+Chile' +
  '&z=16&output=embed';

export const MAP_LINK_URL =
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent('Kivi 770, Maipú, Santiago, Chile');

export const MSG_CONTACT_TITLE = 'Contacto';

export const MSG_CONTACT_SUBTITLE =
  'Visítanos o escríbenos. Estamos en Maipú, Santiago.';

export const WHATSAPP_DEFAULT_MSG =
  'Hola, quisiera más información sobre Civa Bakery.';

/** Enlace wa.me con mensaje opcional. */
export const buildWhatsAppUrl = (message = WHATSAPP_DEFAULT_MSG) =>
  `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
