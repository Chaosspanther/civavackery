import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  MSG_ADMIN_TITLE,
  MSG_ADMIN_FORBIDDEN,
  MSG_ADMIN_LOGIN,
  MSG_ADMIN_EMPTY,
  MSG_ADMIN_LOADING,
  MSG_ADMIN_UPDATE_OK,
  MSG_ADMIN_UPDATE_ERROR,
  MSG_ADMIN_BACK_SHOP,
  MSG_ADMIN_FILTER_ALL,
  MSG_ADMIN_CHANGE_STATUS,
  MSG_ADMIN_ITEMS,
  MSG_ADMIN_CUSTOMER,
  MSG_ADMIN_DELIVERY,
} from '../constants/admin';
import { FULFILLMENT_STATUSES } from '../constants/fulfillment';
import {
  fetchAllOrdersForStaff,
  updateOrderFulfillment,
} from '../utils/adminOrders';
import { getOrderNumber, getFulfillmentLabel } from '../utils/orderTracking';
import { getOrderDeliveryDisplay } from '../utils/deliverySchedule';
import { formatCLP } from '../utils/currency';
import './AdminPanel.css';

const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('es-CL', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const AdminPanel = () => {
  const { isAuthenticated, isStaff, authReady, currentUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    const data = await fetchAllOrdersForStaff(
      filter === 'all' ? null : filter,
    );
    setOrders(data);
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    if (isStaff) {
      loadOrders();
    }
  }, [isStaff, loadOrders]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    setStatusMsg('');
    const result = await updateOrderFulfillment(orderId, newStatus);
    setUpdatingId(null);

    if (result.ok) {
      setStatusMsg(MSG_ADMIN_UPDATE_OK);
      await loadOrders();
      setTimeout(() => setStatusMsg(''), 3000);
    } else {
      setStatusMsg(MSG_ADMIN_UPDATE_ERROR);
    }
  };

  if (!authReady) {
    return (
      <div className="admin-panel">
        <p className="admin-msg">{MSG_ADMIN_LOADING}</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="admin-panel glass">
        <h1>{MSG_ADMIN_TITLE}</h1>
        <p className="admin-msg">{MSG_ADMIN_LOGIN}</p>
        <a href="#cuenta" className="admin-back-link">
          Ir a iniciar sesión
        </a>
      </div>
    );
  }

  if (!isStaff) {
    return (
      <div className="admin-panel glass">
        <h1>{MSG_ADMIN_TITLE}</h1>
        <p className="admin-msg admin-forbidden">{MSG_ADMIN_FORBIDDEN}</p>
        <a href="#inicio" className="admin-back-link">
          {MSG_ADMIN_BACK_SHOP}
        </a>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <header className="admin-header glass">
        <div>
          <h1>{MSG_ADMIN_TITLE}</h1>
          <p className="admin-user">
            {currentUser?.name} · {currentUser?.email}
          </p>
        </div>
        <a href="#inicio" className="admin-back-link">
          {MSG_ADMIN_BACK_SHOP}
        </a>
      </header>

      {statusMsg && (
        <p className="admin-toast" role="status">
          {statusMsg}
        </p>
      )}

      <div className="admin-filters glass">
        <label htmlFor="admin-filter">Filtrar por estado</label>
        <select
          id="admin-filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">{MSG_ADMIN_FILTER_ALL}</option>
          {FULFILLMENT_STATUSES.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="admin-msg">{MSG_ADMIN_LOADING}</p>
      ) : orders.length === 0 ? (
        <p className="admin-msg glass">{MSG_ADMIN_EMPTY}</p>
      ) : (
        <ul className="admin-orders-list">
          {orders.map((order) => {
            const delivery = getOrderDeliveryDisplay(order);
            return (
              <li key={order.id} className="admin-order-card glass">
                <div className="admin-order-top">
                  <div>
                    <span className="admin-order-number">
                      {getOrderNumber(order)}
                    </span>
                    <span className="admin-order-date">
                      {formatDateTime(order.createdAt)}
                    </span>
                  </div>
                  <span className="admin-order-total">
                    {formatCLP(order.total)}
                  </span>
                </div>

                <p className="admin-order-meta">
                  <strong>{MSG_ADMIN_CUSTOMER}:</strong>{' '}
                  {order.invoiceEmail}
                </p>
                <p className="admin-order-meta">
                  <strong>{MSG_ADMIN_DELIVERY}:</strong>{' '}
                  {delivery.title} — {delivery.detail}
                </p>

                <div className="admin-order-items">
                  <strong>{MSG_ADMIN_ITEMS}</strong>
                  <ul>
                    {order.items?.map((item) => (
                      <li key={`${order.id}-${item.id}-${item.config}`}>
                        {item.quantity}× {item.name}
                        {item.config ? ` (${item.config})` : ''}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="admin-status-row">
                  <label htmlFor={`status-${order.id}`}>
                    {MSG_ADMIN_CHANGE_STATUS}
                  </label>
                  <select
                    id={`status-${order.id}`}
                    value={order.fulfillmentStatus}
                    disabled={updatingId === order.id}
                    onChange={(e) =>
                      handleStatusChange(order.id, e.target.value)
                    }
                  >
                    {FULFILLMENT_STATUSES.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <span className="admin-current-badge">
                    {getFulfillmentLabel(order.fulfillmentStatus)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default AdminPanel;
