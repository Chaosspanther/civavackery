/**
 * Formato de moneda chilena (CLP).
 */

const clpFormatter = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/**
 * @param {number} amount Monto en pesos chilenos (entero o decimal).
 * @returns {string} Ej. "$28.000"
 */
export const formatCLP = (amount) =>
  clpFormatter.format(Math.round(Number(amount) || 0));
