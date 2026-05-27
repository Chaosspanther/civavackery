/**
 * Utilidades de seguimiento de pedidos.
 * @module utils/orderTracking
 */

import { ORDER_MAX_DELIVERY_DAYS } from '../constants/orderTracking';
import {
  FULFILLMENT_STATUSES,
  DEFAULT_FULFILLMENT_STATUS,
} from '../constants/fulfillment';
import { buildWhatsAppUrl } from '../constants/contact';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Genera un número de orden legible. */
export const generateOrderNumber = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const suffix = String(Date.now()).slice(-4);
  return `CIVA-${date}-${suffix}`;
};

/**
 * Número de orden para pedidos antiguos sin el campo.
 * @param {object} order
 */
export const getOrderNumber = (order) => {
  if (order?.orderNumber) return order.orderNumber;
  const stamp = order?.createdAt
    ? new Date(order.createdAt).toISOString().slice(0, 10).replace(/-/g, '')
    : '00000000';
  const suffix = order?.id?.split('_')[1]?.slice(-4) ?? '0000';
  return `CIVA-${stamp}-${suffix}`;
};

/**
 * Suma días hábiles (lun–vie) a una fecha.
 * @param {Date|string} start
 * @param {number} days
 */
export const addBusinessDays = (start, days) => {
  const d = new Date(start);
  let added = 0;
  while (added < days) {
    d.setDate(d.getDate() + 1);
    const weekday = d.getDay();
    if (weekday !== 0 && weekday !== 6) added += 1;
  }
  return d;
};

/**
 * Pasos con estado según fulfillment_status en BD.
 * @param {string} fulfillmentStatus
 */
export const getTrackingStepsState = (fulfillmentStatus) => {
  const status = fulfillmentStatus || DEFAULT_FULFILLMENT_STATUS;
  const currentIndex = FULFILLMENT_STATUSES.findIndex(
    (step) => step.key === status,
  );
  const idx = currentIndex >= 0 ? currentIndex : 0;

  return FULFILLMENT_STATUSES.map((step, index) => ({
    ...step,
    status:
      index < idx ? 'done' : index === idx ? 'active' : 'pending',
  }));
};

/**
 * Etiqueta legible del estado actual.
 * @param {string} fulfillmentStatus
 */
export const getFulfillmentLabel = (fulfillmentStatus) => {
  const found = FULFILLMENT_STATUSES.find(
    (s) => s.key === fulfillmentStatus,
  );
  return found?.label ?? 'Ingresado';
};

/**
 * Fecha estimada de entrega (días hábiles).
 * @param {string} createdAt
 */
export const getEstimatedDeliveryDate = (createdAt) =>
  addBusinessDays(createdAt, ORDER_MAX_DELIVERY_DAYS);

export const formatDeliveryDate = (date) =>
  date.toLocaleDateString('es-CL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

/**
 * URL de WhatsApp con mensaje de consulta de pedido.
 * @param {string} orderNumber
 */
export const buildOrderWhatsAppUrl = (orderNumber) => {
  const text =
    `Hola Civa Bakery, consulto por mi pedido ${orderNumber}.`;
  return buildWhatsAppUrl(text);
};

/**
 * URL pública para abrir seguimiento del pedido en la web.
 * @param {string} orderNumber
 */
export const buildOrderTrackingUrl = (orderNumber) => {
  const fromEnv = import.meta.env.VITE_APP_URL?.replace(/\/$/, '');
  const base =
    fromEnv ||
    (typeof window !== 'undefined' ? window.location.origin : '');
  const code = encodeURIComponent(orderNumber || '');
  return `${base}/#historial?pedido=${code}`;
};
