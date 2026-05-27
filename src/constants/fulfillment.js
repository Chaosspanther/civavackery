/** Estados de preparación y despacho de pedidos. */

export const ROLE_CUSTOMER = 'customer';

export const ROLE_STAFF = 'staff';

export const ROLE_ADMIN = 'admin';

export const STAFF_ROLES = [ROLE_STAFF, ROLE_ADMIN];

export const FULFILLMENT_INGRESADO = 'ingresado';

export const FULFILLMENT_PREPARANDO = 'preparando';

export const FULFILLMENT_LISTA = 'lista';

export const FULFILLMENT_DESPACHADO = 'despachado';

export const FULFILLMENT_ENTREGADO = 'entregado';

export const FULFILLMENT_STATUSES = [
  { key: FULFILLMENT_INGRESADO, label: 'Ingresado' },
  { key: FULFILLMENT_PREPARANDO, label: 'Preparando' },
  { key: FULFILLMENT_LISTA, label: 'Lista para despachar' },
  { key: FULFILLMENT_DESPACHADO, label: 'Despachado' },
  { key: FULFILLMENT_ENTREGADO, label: 'Entregado' },
];

export const DEFAULT_FULFILLMENT_STATUS = FULFILLMENT_INGRESADO;

/**
 * @param {string} role
 * @returns {boolean}
 */
export const isStaffRole = (role) => STAFF_ROLES.includes(role);
