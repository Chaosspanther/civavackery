import React from 'react';
import './QuantityControls.css';

/**
 * Controles +/- para cantidad de producto.
 */
const QuantityControls = ({
  quantity,
  onIncrease,
  onDecrease,
  size = 'md',
  label = 'Cantidad',
}) => (
  <div
    className={`qty-controls qty-${size}`}
    role="group"
    aria-label={label}
  >
    <button
      type="button"
      className="qty-btn qty-minus"
      onClick={onDecrease}
      disabled={quantity <= 0}
      aria-label="Disminuir cantidad"
    >
      −
    </button>
    <span className="qty-value" aria-live="polite">
      {quantity}
    </span>
    <button
      type="button"
      className="qty-btn qty-plus"
      onClick={onIncrease}
      aria-label="Aumentar cantidad"
    >
      +
    </button>
  </div>
);

export default QuantityControls;
