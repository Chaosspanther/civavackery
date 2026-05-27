/**
 * Precios y claves de carrito para tortas configurables.
 */

import {
  PORTION_PRICE_MULTIPLIERS,
  FLOOR_PRICE_MULTIPLIERS,
  PORTION_TIERS,
  isWeddingCake,
} from '../constants/cakes';
import { getWeddingPortionsSummary } from './cakePortions';
import { getEffectivePrice } from './productPrice';

/**
 * @param {number} basePrice
 * @param {{ portionTier: string, floors?: number }} config
 * @param {boolean} wedding
 */
export const calculateCakePrice = (basePrice, config, wedding) => {
  const portionMult =
    PORTION_PRICE_MULTIPLIERS[config.portionTier] ?? 1;
  if (!wedding) {
    return Math.round(basePrice * portionMult);
  }
  const floors = config.floors ?? 1;
  const floorMult = FLOOR_PRICE_MULTIPLIERS[floors] ?? 1;
  return Math.round(basePrice * portionMult * floorMult);
};

/**
 * @param {object} product
 * @param {{ portionTier: string, floors?: number }} config
 * @param {boolean} isAuthenticated
 */
export const getConfiguredCakePrice = (
  product,
  config,
  isAuthenticated,
) => {
  const base = getEffectivePrice(product, isAuthenticated);
  return calculateCakePrice(base, config, isWeddingCake(product));
};

/**
 * @param {number} productId
 * @param {{ portionTier: string, floors?: number }|null} cakeConfig
 */
export const buildCartItemKey = (productId, cakeConfig) => {
  if (!cakeConfig) return String(productId);
  const floors = cakeConfig.floors ?? 1;
  return `${productId}-${cakeConfig.portionTier}-${floors}`;
};

/**
 * @param {{ portionTier: string, floors?: number }} cakeConfig
 * @param {boolean} wedding
 */
export const formatCakeConfigLabel = (cakeConfig, wedding) => {
  const tier = PORTION_TIERS.find((p) => p.id === cakeConfig.portionTier);
  if (!tier) return '';
  if (!wedding) return tier.label;

  const floors = cakeConfig.floors ?? 1;
  const { total } = getWeddingPortionsSummary(
    cakeConfig.portionTier,
    floors,
  );
  const portionText =
    floors > 1 && total.label ? total.label : tier.label;
  return `${portionText} · ${floors} ${floors === 1 ? 'piso' : 'pisos'}`;
};

/**
 * Precio mínimo (tamaño pequeño, 1 piso).
 * @param {object} product
 * @param {boolean} isAuthenticated
 */
export const getCakeFromPrice = (product, isAuthenticated) => {
  const base = getEffectivePrice(product, isAuthenticated);
  return calculateCakePrice(
    base,
    { portionTier: 'small', floors: 1 },
    isWeddingCake(product),
  );
};
