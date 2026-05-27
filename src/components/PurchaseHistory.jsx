import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getOrdersByUser } from '../utils/orderHistory';
import {
  MSG_HISTORY_EMPTY,
  MSG_HISTORY_TITLE,
  MSG_HISTORY_LOADING,
} from '../constants/orders';
import OrderTracking from './OrderTracking';
import { getOrderNumber } from '../utils/orderTracking';
import { getOrderDeliveryDisplay } from '../utils/deliverySchedule';
import { formatCLP } from '../utils/currency';
import './PurchaseHistory.css';

const formatDate = (iso) => {
  const d = new Date(iso);
  return d.toLocaleDateString('es-CL', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatInvoice = (type) => (type === 'factura' ? 'Factura' : 'Boleta');

const PurchaseHistory = () => {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser?.id) {
      setOrders([]);
      setLoading(false);
      return undefined;
    }

    let mounted = true;
    setLoading(true);

    getOrdersByUser(currentUser.id).then((data) => {
      if (mounted) {
        setOrders(data);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
    };
  }, [currentUser?.id]);

  if (!currentUser) return null;

  if (loading) {
    return (
      <div className="history-empty glass">
        <p>{MSG_HISTORY_LOADING}</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="history-empty glass">
        <p>{MSG_HISTORY_EMPTY}</p>
        <a href="#catalogo" className="history-catalog-link">
          Ir al catálogo
        </a>
      </div>
    );
  }

  return (
    <div className="purchase-history">
      <h3>{MSG_HISTORY_TITLE}</h3>
      <ul className="orders-list">
        {orders.map((order) => {
          const deliveryInfo = getOrderDeliveryDisplay(order);
          return (
          <li key={order.id} className="order-card glass">
            <div className="order-header">
              <div className="order-header-left">
                <span className="order-number">
                  {getOrderNumber(order)}
                </span>
                <span className="order-date">
                  {formatDate(order.createdAt)}
                </span>
              </div>
              <span className="order-total">
                {formatCLP(order.total)}
              </span>
            </div>
            <OrderTracking order={order} compact />
            <p className="order-meta">
              {deliveryInfo.title}: {deliveryInfo.detail}
              <br />
              {formatInvoice(order.invoiceType)} · enviada a{' '}
              {order.invoiceEmail}
              {order.appliedCoupon && (
                <> · cupón <strong>{order.appliedCoupon}</strong></>
              )}
            </p>
            <ul className="order-items">
              {order.items.map((item) => (
                <li key={`${order.id}-${item.id}`}>
                  <span>{item.name}</span>
                  <span>
                    {item.quantity} × {formatCLP(item.price)} ={' '}
                    {formatCLP(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>
            {order.discountAmount > 0 && (
              <p className="order-discount">
                Descuento aplicado: -{formatCLP(order.discountAmount)}
              </p>
            )}
          </li>
          );
        })}
      </ul>
    </div>
  );
};

export default PurchaseHistory;
