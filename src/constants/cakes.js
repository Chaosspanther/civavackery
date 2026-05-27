/**
 * Configuración de tortas personalizables (porciones y pisos).
 */

import { BIRTHDAY_CAKE_CATEGORY } from './promo';

export const WEDDING_CAKE_CATEGORY = 'Tortas para Boda';

export const CONFIGURABLE_CAKE_CATEGORIES = [
  BIRTHDAY_CAKE_CATEGORY,
  WEDDING_CAKE_CATEGORY,
];

/** Orden de pisos de abajo hacia arriba. */
export const TIER_ORDER_BOTTOM_TO_TOP = ['large', 'medium', 'small'];

export const PORTION_TIERS = [
  {
    id: 'small',
    label: '5 a 10 porciones',
    minPortions: 5,
    maxPortions: 10,
    diameter: '10–15 cm',
    floorRole: 'Piso superior (base para topper)',
  },
  {
    id: 'medium',
    label: '15 a 25 porciones',
    minPortions: 15,
    maxPortions: 25,
    diameter: '16–20 cm',
    floorRole: 'Piso medio',
  },
  {
    id: 'large',
    label: '40 a 50 porciones',
    minPortions: 40,
    maxPortions: 50,
    diameter: '24–30 cm',
    floorRole: 'Piso inferior (base)',
  },
];

export const PORTION_PRICE_MULTIPLIERS = {
  small: 1,
  medium: 1.65,
  large: 2.5,
};

export const FLOOR_PRICE_MULTIPLIERS = {
  1: 1,
  2: 1.45,
  3: 1.85,
};

export const MSG_CAKE_MODAL_TITLE = 'Personaliza tu torta';

export const MSG_CAKE_INGREDIENTS = 'Ingredientes';

export const MSG_CAKE_PORTIONS = 'Tamaño y porciones';

export const MSG_CAKE_FLOORS = 'Cantidad de pisos';

export const MSG_CAKE_FLOOR_HINT =
  'El diámetro de cada piso depende del tamaño elegido. ' +
  'Consulta la guía de medidas abajo.';

export const MSG_CAKE_SIZE_GUIDE_BIRTHDAY = 'Guía de medidas';

export const MSG_CAKE_SIZE_GUIDE_WEDDING = 'Guía de medidas por piso';

export const MSG_CAKE_GUIDE_DIAMETER = 'Diámetro';

export const MSG_CAKE_GUIDE_PORTIONS = 'Porciones';

export const MSG_CAKE_GUIDE_FLOOR = 'Piso';

export const MSG_CAKE_FLOOR_LOCKED =
  'Este tamaño no permite más pisos. ' +
  '5–10 porciones: 1 piso. 15–25 porciones: máximo 2 pisos.';

export const MSG_CAKE_TOTAL_PORTIONS = 'Total estimado';

export const MSG_CAKE_ADD = 'Agregar al carrito';

export const MSG_CAKE_FROM_PRICE = 'Desde';

export const MSG_CAKE_CUSTOMIZE = 'Personalizar';

export const isConfigurableCake = (product) =>
  CONFIGURABLE_CAKE_CATEGORIES.includes(product?.category);

export const isWeddingCake = (product) =>
  product?.category === WEDDING_CAKE_CATEGORY;

/**
 * Pisos máximos según porciones (regla de negocio).
 * @param {string} portionTierId
 * @returns {number}
 */
export const getMaxFloorsForPortion = (portionTierId) => {
  if (portionTierId === 'small') return 1;
  if (portionTierId === 'medium') return 2;
  return 3;
};

/**
 * Pisos permitidos para un tamaño.
 * @param {string} portionTierId
 * @returns {number[]}
 */
export const getAllowedFloors = (portionTierId) => {
  const max = getMaxFloorsForPortion(portionTierId);
  return Array.from({ length: max }, (_, i) => i + 1);
};

/**
 * Ajusta pisos si el tamaño no los permite.
 * @param {string} portionTierId
 * @param {number} floors
 * @returns {number}
 */
export const clampFloorsToPortion = (portionTierId, floors) => {
  const max = getMaxFloorsForPortion(portionTierId);
  return Math.min(Math.max(1, floors), max);
};
