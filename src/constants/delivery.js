/** Programación de entrega al finalizar la compra. */

import { ORDER_MAX_DELIVERY_DAYS } from './orderTracking';

export const DELIVERY_LEAD_BUSINESS_DAYS = ORDER_MAX_DELIVERY_DAYS;

export const DELIVERY_TYPE_WITHIN = 'within_business_days';

export const DELIVERY_TYPE_SCHEDULED = 'scheduled';

export const MSG_DELIVERY_TITLE = '¿Cuándo necesitas tu pedido?';

export const MSG_DELIVERY_HINT =
  'Elige si lo necesitas pronto o agenda una fecha. ' +
  'Las fechas antes de 4 días hábiles no están disponibles.';

export const MSG_DELIVERY_WITHIN_LABEL =
  'Lo necesito dentro de 4 días hábiles';

export const MSG_DELIVERY_WITHIN_DESC =
  'Preparamos y entregamos en un máximo de 4 días hábiles.';

export const MSG_DELIVERY_SCHEDULED_LABEL =
  'Elegir fecha y hora';

export const MSG_DELIVERY_SCHEDULED_DESC =
  'Indica el día y la hora en que lo necesitas.';

export const MSG_DELIVERY_DATE_LABEL = 'Fecha';

export const MSG_DELIVERY_TIME_LABEL = 'Hora';

export const MSG_DELIVERY_MIN_DATE =
  'La primera fecha disponible es después de 4 días hábiles.';

export const MSG_DELIVERY_CONTINUE = 'Continuar';

export const MSG_DELIVERY_TRACKING_WITHIN =
  'Entrega dentro de 4 días hábiles';

export const MSG_DELIVERY_TRACKING_SCHEDULED =
  'Fecha solicitada';

export const MSG_DELIVERY_UNTIL = 'Hasta el';
