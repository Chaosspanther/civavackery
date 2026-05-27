/**
 * Pedidos para personal (staff).
 * @module utils/adminOrders
 */

import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { mapOrderRow } from './orderHistory';

/**
 * @param {string|null} statusFilter
 * @returns {Promise<object[]>}
 */
export const fetchAllOrdersForStaff = async (statusFilter = null) => {
  if (!isSupabaseConfigured) {
    return [];
  }

  let query = supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (statusFilter && statusFilter !== 'all') {
    query = query.eq('fulfillment_status', statusFilter);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[admin] fetchOrders', error.message);
    return [];
  }

  return (data || []).map(mapOrderRow);
};

/**
 * @param {string} orderId
 * @param {string} fulfillmentStatus
 * @returns {Promise<{ ok: boolean, order?: object }>}
 */
export const updateOrderFulfillment = async (orderId, fulfillmentStatus) => {
  if (!isSupabaseConfigured || !orderId) {
    return { ok: false };
  }

  const { data, error } = await supabase
    .from('orders')
    .update({ fulfillment_status: fulfillmentStatus })
    .eq('id', orderId)
    .select()
    .single();

  if (error) {
    console.error('[admin] updateFulfillment', error.message);
    return { ok: false };
  }

  return { ok: true, order: mapOrderRow(data) };
};
