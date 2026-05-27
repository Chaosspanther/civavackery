/**
 * Envío de confirmación de pedido vía EmailJS.
 */

import emailjs from '@emailjs/browser';
import { formatCLP } from './currency';
import { buildOrderTrackingUrl } from './orderTracking';
import { getOrderDeliveryDisplay } from './deliverySchedule';
import {
  EMAIL_TRACKING_CTA,
  EMAIL_TRACKING_INTRO,
} from '../constants/email';

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

/** Indica si las variables de entorno están configuradas. */
export const isEmailConfigured = () =>
  Boolean(SERVICE_ID && TEMPLATE_ID && PUBLIC_KEY);

/**
 * @param {object[]} items
 * @returns {string}
 */
export const formatOrderItemsText = (items) =>
  items
    .map(
      (item) =>
        `${item.quantity}× ${item.name} — ${formatCLP(item.lineTotal)}`,
    )
    .join('\n');

/**
 * Envía correo de confirmación al cliente.
 * @param {object} params
 */
export const sendOrderConfirmationEmail = async ({
  toEmail,
  customerName,
  orderNumber,
  invoiceType,
  orderTotal,
  items,
  delivery,
}) => {
  if (!isEmailConfigured()) {
    return { ok: false, reason: 'not_configured' };
  }

  const mail = toEmail?.trim();
  if (!mail) {
    return { ok: false, reason: 'no_email' };
  }

  const trackingLink = buildOrderTrackingUrl(orderNumber);
  const deliveryInfo = delivery
    ? getOrderDeliveryDisplay({ delivery, createdAt: new Date().toISOString() })
    : null;
  const deliveryLine = deliveryInfo
    ? `${deliveryInfo.title}: ${deliveryInfo.detail}`
    : '';

  try {
    await emailjs.send(
      SERVICE_ID,
      TEMPLATE_ID,
      {
        to_email: mail,
        customer_name: customerName || 'Cliente',
        order_number: orderNumber,
        invoice_type: invoiceType === 'factura' ? 'Factura' : 'Boleta',
        order_total: formatCLP(orderTotal),
        order_items: formatOrderItemsText(items),
        tracking_link: trackingLink,
        tracking_cta: EMAIL_TRACKING_CTA,
        tracking_intro: EMAIL_TRACKING_INTRO,
        tracking_line:
          `${EMAIL_TRACKING_INTRO}, ${EMAIL_TRACKING_CTA}: ${trackingLink}`,
        delivery_line: deliveryLine,
      },
      { publicKey: PUBLIC_KEY },
    );
    return { ok: true };
  } catch {
    return { ok: false, reason: 'send_failed' };
  }
};
