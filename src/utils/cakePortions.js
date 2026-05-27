/**
 * Cálculo de pisos apilados y porciones totales (tortas de boda).
 */

import {
  PORTION_TIERS,
  TIER_ORDER_BOTTOM_TO_TOP,
  clampFloorsToPortion,
} from '../constants/cakes';

const tierById = Object.fromEntries(
  PORTION_TIERS.map((t) => [t.id, t]),
);

/**
 * Pisos incluidos según tamaño máximo y cantidad elegida.
 * @param {string} portionTierId
 * @param {number} floorCount
 * @returns {import('../constants/cakes').PORTION_TIERS[0][]}
 */
export const getStackedTiers = (portionTierId, floorCount) => {
  const anchorIndex = TIER_ORDER_BOTTOM_TO_TOP.indexOf(portionTierId);
  if (anchorIndex < 0) return [];
  const count = clampFloorsToPortion(portionTierId, floorCount);
  const ids = TIER_ORDER_BOTTOM_TO_TOP.slice(
    anchorIndex,
    anchorIndex + count,
  );
  return ids.map((id) => tierById[id]).filter(Boolean);
};

/**
 * @param {import('../constants/cakes').PORTION_TIERS[0][]} stacked
 */
export const getTotalPortions = (stacked) => {
  if (!stacked.length) {
    return { min: 0, max: 0, label: '' };
  }
  const min = stacked.reduce((sum, t) => sum + t.minPortions, 0);
  const max = stacked.reduce((sum, t) => sum + t.maxPortions, 0);
  return {
    min,
    max,
    label: `${min} a ${max} porciones`,
  };
};

/**
 * @param {string} portionTierId
 * @param {number} floorCount
 */
export const getWeddingPortionsSummary = (portionTierId, floorCount) => {
  const stacked = getStackedTiers(portionTierId, floorCount);
  return {
    stacked,
    total: getTotalPortions(stacked),
  };
};
