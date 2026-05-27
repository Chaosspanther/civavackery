/**
 * Fechas de entrega y validación de días hábiles.
 */

import {
  DELIVERY_LEAD_BUSINESS_DAYS,
  DELIVERY_TYPE_WITHIN,
  DELIVERY_TYPE_SCHEDULED,
  MSG_DELIVERY_UNTIL,
  MSG_DELIVERY_TRACKING_WITHIN,
  MSG_DELIVERY_TRACKING_SCHEDULED,
} from '../constants/delivery';
import { addBusinessDays, formatDeliveryDate } from './orderTracking';

const pad = (n) => String(n).padStart(2, '0');

/**
 * @param {Date} date
 */
export const toDateInputValue = (date) => {
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  return `${y}-${m}-${d}`;
};

/**
 * Primer día disponible (4 días hábiles desde hoy).
 * @param {Date} [from]
 */
export const getMinDeliveryDate = (from = new Date()) => {
  const min = addBusinessDays(from, DELIVERY_LEAD_BUSINESS_DAYS);
  min.setHours(0, 0, 0, 0);
  return min;
};

/**
 * Fin de ventana "dentro de 4 días hábiles".
 * @param {Date} [from]
 */
export const getWithinDeliveryEndDate = (from = new Date()) =>
  addBusinessDays(from, DELIVERY_LEAD_BUSINESS_DAYS);

/**
 * @param {string} dateValue YYYY-MM-DD
 */
export const isDateBeforeMinDelivery = (dateValue) => {
  if (!dateValue) return true;
  const min = getMinDeliveryDate();
  const picked = new Date(`${dateValue}T12:00:00`);
  picked.setHours(0, 0, 0, 0);
  return picked < min;
};

/** Horarios de retiro / entrega. */
export const DELIVERY_TIME_SLOTS = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
];

/**
 * @param {Date} date
 * @param {string} time HH:mm
 */
export const buildScheduledDateTime = (dateValue, time) => {
  const [h, m] = time.split(':').map(Number);
  const d = new Date(`${dateValue}T12:00:00`);
  d.setHours(h, m, 0, 0);
  return d;
};

/**
 * @param {Date} [orderedAt]
 */
export const buildWithinDeliveryChoice = (orderedAt = new Date()) => {
  const end = getWithinDeliveryEndDate(orderedAt);
  end.setHours(18, 0, 0, 0);
  const endLabel = formatDeliveryDate(end);
  return {
    type: DELIVERY_TYPE_WITHIN,
    scheduledAt: end.toISOString(),
    dateLabel: `${MSG_DELIVERY_UNTIL} ${endLabel}`,
    timeLabel: null,
    endDate: end.toISOString(),
  };
};

/**
 * @param {string} dateValue
 * @param {string} time
 */
export const buildScheduledDeliveryChoice = (dateValue, time) => {
  const scheduled = buildScheduledDateTime(dateValue, time);
  const dateOnly = formatDeliveryDate(scheduled);
  return {
    type: DELIVERY_TYPE_SCHEDULED,
    scheduledAt: scheduled.toISOString(),
    dateLabel: dateOnly,
    timeLabel: time,
    endDate: null,
  };
};

/**
 * Texto para seguimiento e historial.
 * @param {object} order
 */
export const getOrderDeliveryDisplay = (order) => {
  const delivery = order?.delivery;
  if (!delivery) {
    const fallback = getWithinDeliveryEndDate(order?.createdAt);
    return {
      title: MSG_DELIVERY_TRACKING_WITHIN,
      detail: formatDeliveryDate(fallback),
      scheduledAt: fallback.toISOString(),
    };
  }

  if (delivery.type === DELIVERY_TYPE_SCHEDULED) {
    const detail = delivery.timeLabel
      ? `${delivery.dateLabel} · ${delivery.timeLabel} hrs`
      : delivery.dateLabel;
    return {
      title: MSG_DELIVERY_TRACKING_SCHEDULED,
      detail,
      scheduledAt: delivery.scheduledAt,
    };
  }

  return {
    title: MSG_DELIVERY_TRACKING_WITHIN,
    detail: delivery.dateLabel,
    scheduledAt: delivery.scheduledAt,
  };
};
