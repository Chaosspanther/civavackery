/**
 * Historial de pedidos en Supabase.
 * @module utils/orderHistory
 */

import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { generateOrderNumber } from './orderTracking';
import { DEFAULT_FULFILLMENT_STATUS } from '../constants/fulfillment';

/**
 * @param {object} row
 * @returns {object}
 */
export const mapOrderRow = (row) => ({
  id: row.id,
  userId: row.user_id,
  orderNumber: row.order_number,
  createdAt: row.created_at,
  subtotal: Number(row.subtotal),
  discountAmount: Number(row.discount_amount),
  total: Number(row.total),
  invoiceType: row.invoice_type,
  invoiceEmail: row.invoice_email,
  appliedCoupon: row.applied_coupon,
  items: row.items,
  delivery: row.delivery,
  fulfillmentStatus:
    row.fulfillment_status || row.status || DEFAULT_FULFILLMENT_STATUS,
});

/**
 * Guarda un pedido asociado al usuario.
 * @param {string} userId
 * @param {object} order
 * @returns {Promise<object|null>}
 */
export const saveOrder = async (userId, order) => {
  if (!isSupabaseConfigured || !userId) {
    return null;
  }

  const orderNumber = order.orderNumber || generateOrderNumber();
  const payload = {
    user_id: userId,
    order_number: orderNumber,
    subtotal: order.subtotal,
    discount_amount: order.discountAmount ?? 0,
    total: order.total,
    invoice_type: order.invoiceType,
    invoice_email: order.invoiceEmail,
    applied_coupon: order.appliedCoupon || null,
    items: order.items,
    delivery: order.delivery || null,
    fulfillment_status:
      order.fulfillmentStatus || DEFAULT_FULFILLMENT_STATUS,
  };

  const { data, error } = await supabase
    .from('orders')
    .insert(payload)
    .select()
    .single();

  if (error) {
    console.error('[orders] saveOrder', error.message);
    return {
      id: `local_${Date.now()}`,
      userId,
      createdAt: order.createdAt || new Date().toISOString(),
      ...order,
      orderNumber,
    };
  }

  return mapOrderRow(data);
};

/**
 * Obtiene pedidos del usuario, más recientes primero.
 * @param {string} userId
 * @returns {Promise<object[]>}
 */
export const getOrdersByUser = async (userId) => {
  if (!isSupabaseConfigured || !userId) {
    return [];
  }

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[orders] getOrdersByUser', error.message);
    return [];
  }

  return (data || []).map(mapOrderRow);
};
