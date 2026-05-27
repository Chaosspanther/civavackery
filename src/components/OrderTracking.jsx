import React from 'react';
import {
  MSG_TRACKING_TITLE,
  MSG_TRACKING_MAX_DAYS,
  MSG_ORDER_NUMBER_LABEL,
} from '../constants/orderTracking';
import {
  getOrderNumber,
  getTrackingStepsState,
} from '../utils/orderTracking';
import { getOrderDeliveryDisplay } from '../utils/deliverySchedule';
import './OrderTracking.css';

/**
 * Barra de seguimiento del pedido (ingresado → preparando → despacho).
 * @param {{ order: object, compact?: boolean }} props
 */
const OrderTracking = ({ order, compact = false }) => {
  const orderNumber = getOrderNumber(order);
  const steps = getTrackingStepsState(order.fulfillmentStatus);
  const deliveryDisplay = getOrderDeliveryDisplay(order);

  return (
    <div className={`order-tracking ${compact ? 'compact' : ''}`}>
      {!compact && <h4 className="tracking-title">{MSG_TRACKING_TITLE}</h4>}
      <p className="tracking-order-id">
        {MSG_ORDER_NUMBER_LABEL}: <strong>{orderNumber}</strong>
      </p>
      <ol className="tracking-steps" aria-label="Estado del pedido">
        {steps.map((step, index) => (
          <li
            key={step.key}
            className={`tracking-step status-${step.status}`}
          >
            <span className="step-marker" aria-hidden="true">
              {step.status === 'done' ? '✓' : index + 1}
            </span>
            <span className="step-label">{step.label}</span>
            {index < steps.length - 1 && (
              <span className="step-connector" aria-hidden="true" />
            )}
          </li>
        ))}
      </ol>
      <p className="tracking-eta">
        {deliveryDisplay.title}:{' '}
        <strong>{deliveryDisplay.detail}</strong>
      </p>
      <p className="tracking-max-days">{MSG_TRACKING_MAX_DAYS}</p>
    </div>
  );
};

export default OrderTracking;
