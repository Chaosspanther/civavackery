/** Seguimiento de pedidos y plazos de entrega. */

export const ORDER_MAX_DELIVERY_DAYS = 4;

/** @deprecated Usar FULFILLMENT_STATUSES en constants/fulfillment.js */
export { FULFILLMENT_STATUSES as TRACKING_STEPS } from './fulfillment';

export const MSG_TRACKING_TITLE = 'Seguimiento de tu pedido';

export const MSG_TRACKING_MAX_DAYS =
  'Tu pedido puede tardar un máximo de 4 días hábiles en llegar.';

export const MSG_TRACKING_HISTORY_HINT =
  'Puedes revisar el estado en Mis compras cuando quieras.';

export const MSG_GUEST_THANKS_DELIVERY =
  'Tu pedido llegará en un plazo máximo de 4 días hábiles.';

export const MSG_GUEST_THANKS_WHATSAPP =
  'Ante cualquier consulta, guarda tu número de orden y escríbenos ' +
  'por nuestro canal de WhatsApp.';

export const MSG_ORDER_NUMBER_LABEL = 'Número de orden';

export const MSG_WHATSAPP_CTA = 'Consultar por WhatsApp';
