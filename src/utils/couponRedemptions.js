/**
 * Cupones canjeados por usuario (Supabase).
 * @module utils/couponRedemptions
 */

import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  SUBSCRIBER_COUPON_CODE,
  BIRTHDAY_COUPON_CODE,
} from '../constants/promo';

const TRACKED_COUPONS = [SUBSCRIBER_COUPON_CODE, BIRTHDAY_COUPON_CODE];

/**
 * @param {string} code
 * @returns {string|null}
 */
export const normalizeCouponCode = (code) => {
  const normalized = code.trim().toUpperCase();
  if (normalized === 'CUMPLE') {
    return BIRTHDAY_COUPON_CODE;
  }
  if (TRACKED_COUPONS.includes(normalized)) {
    return normalized;
  }
  return null;
};

/**
 * @param {string} userId
 * @returns {Promise<string[]>}
 */
export const fetchRedeemedCoupons = async (userId) => {
  if (!isSupabaseConfigured || !userId) {
    return [];
  }

  const { data, error } = await supabase
    .from('coupon_redemptions')
    .select('coupon_code')
    .eq('user_id', userId);

  if (error) {
    console.error('[coupons] fetchRedeemed', error.message);
    return [];
  }

  return (data || []).map((row) => row.coupon_code);
};

/**
 * @param {string} userId
 * @param {string} couponCode
 * @param {string|null} orderId
 * @returns {Promise<boolean>}
 */
export const markCouponRedeemed = async (
  userId,
  couponCode,
  orderId = null,
) => {
  if (!isSupabaseConfigured || !userId || !couponCode) {
    return false;
  }

  const normalized = normalizeCouponCode(couponCode);
  if (!normalized) {
    return false;
  }

  const { error } = await supabase.from('coupon_redemptions').insert({
    user_id: userId,
    coupon_code: normalized,
    order_id: orderId,
  });

  if (error) {
    if (error.code === '23505') {
      return true;
    }
    console.error('[coupons] markRedeemed', error.message);
    return false;
  }

  return true;
};
