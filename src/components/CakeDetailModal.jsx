import React, { useState, useEffect, useMemo } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import {
  PORTION_TIERS,
  MSG_CAKE_MODAL_TITLE,
  MSG_CAKE_INGREDIENTS,
  MSG_CAKE_PORTIONS,
  MSG_CAKE_FLOORS,
  MSG_CAKE_FLOOR_HINT,
  MSG_CAKE_SIZE_GUIDE_BIRTHDAY,
  MSG_CAKE_SIZE_GUIDE_WEDDING,
  MSG_CAKE_GUIDE_DIAMETER,
  MSG_CAKE_GUIDE_PORTIONS,
  MSG_CAKE_GUIDE_FLOOR,
  MSG_CAKE_FLOOR_LOCKED,
  MSG_CAKE_TOTAL_PORTIONS,
  MSG_CAKE_ADD,
  getAllowedFloors,
  clampFloorsToPortion,
  isWeddingCake,
} from '../constants/cakes';
import {
  getConfiguredCakePrice,
  formatCakeConfigLabel,
  buildCartItemKey,
} from '../utils/cakePricing';
import { getWeddingPortionsSummary } from '../utils/cakePortions';
import { getProductForCart } from '../utils/productPrice';
import { formatCLP } from '../utils/currency';
import ProductPrice from './ProductPrice';
import './CakeDetailModal.css';

const DEFAULT_CONFIG = {
  portionTier: 'small',
  floors: 1,
};

const CakeDetailModal = ({ product, isOpen, onClose }) => {
  const { addToCart, openCart } = useCart();
  const { isAuthenticated } = useAuth();
  const wedding = isWeddingCake(product);

  const [portionTier, setPortionTier] = useState(DEFAULT_CONFIG.portionTier);
  const [floors, setFloors] = useState(DEFAULT_CONFIG.floors);

  useEffect(() => {
    if (isOpen) {
      setPortionTier(DEFAULT_CONFIG.portionTier);
      setFloors(DEFAULT_CONFIG.floors);
    }
  }, [isOpen, product?.id]);

  const allowedFloors = useMemo(
    () => getAllowedFloors(portionTier),
    [portionTier],
  );

  useEffect(() => {
    setFloors((prev) => clampFloorsToPortion(portionTier, prev));
  }, [portionTier]);

  const weddingPortions = useMemo(() => {
    if (!wedding) return null;
    return getWeddingPortionsSummary(portionTier, floors);
  }, [wedding, portionTier, floors]);

  if (!isOpen || !product) return null;

  const cakeConfig = { portionTier, floors: wedding ? floors : 1 };
  const stackedTierIds = weddingPortions?.stacked.map((t) => t.id) ?? [];
  const configuredPrice = getConfiguredCakePrice(
    product,
    cakeConfig,
    isAuthenticated,
  );
  const configLabel = formatCakeConfigLabel(cakeConfig, wedding);

  const handleAdd = () => {
    const base = getProductForCart(product, isAuthenticated);
    const cartKey = buildCartItemKey(product.id, cakeConfig);
    addToCart({
      ...base,
      cartKey,
      price: configuredPrice,
      cakeConfig,
      configLabel,
      name: product.name,
    });
    openCart();
    onClose();
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="cake-modal-overlay"
      role="presentation"
      onClick={handleOverlayClick}
    >
      <div
        className="cake-modal glass"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cake-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="cake-modal-close"
          onClick={onClose}
          aria-label="Cerrar"
        >
          &times;
        </button>

        <div className="cake-modal-header">
          <img src={product.image} alt={product.name} />
          <div>
            <h2 id="cake-modal-title">{product.name}</h2>
            <p className="cake-modal-subtitle">{MSG_CAKE_MODAL_TITLE}</p>
            <p className="cake-modal-desc">{product.description}</p>
          </div>
        </div>

        {product.ingredients?.length > 0 && (
          <section className="cake-modal-section">
            <h3>{MSG_CAKE_INGREDIENTS}</h3>
            <ul className="cake-ingredients-list">
              {product.ingredients.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        <section className="cake-modal-section">
          <h3>{MSG_CAKE_PORTIONS}</h3>
          <div className="cake-option-grid">
            {PORTION_TIERS.map((tier) => (
              <button
                key={tier.id}
                type="button"
                className={`cake-option-btn ${
                  portionTier === tier.id ? 'active' : ''
                }`}
                onClick={() => setPortionTier(tier.id)}
              >
                <span className="cake-option-label">{tier.label}</span>
                {wedding ? (
                  <span className="cake-option-meta">
                    {tier.diameter} · {tier.floorRole}
                  </span>
                ) : (
                  <span className="cake-option-meta">{tier.diameter}</span>
                )}
              </button>
            ))}
          </div>
        </section>

        {wedding && (
          <section className="cake-modal-section">
            <h3>{MSG_CAKE_FLOORS}</h3>
            <p className="cake-floor-hint">{MSG_CAKE_FLOOR_HINT}</p>
            <div className="cake-floors-row">
              {[1, 2, 3].map((n) => {
                const disabled = !allowedFloors.includes(n);
                const preview = getWeddingPortionsSummary(portionTier, n);
                const totalLabel =
                  n > 1 && preview.total.label ? preview.total.label : null;
                return (
                  <button
                    key={n}
                    type="button"
                    className={`cake-floor-btn ${
                      floors === n ? 'active' : ''
                    } ${disabled ? 'disabled' : ''}`}
                    disabled={disabled}
                    onClick={() => setFloors(n)}
                    title={disabled ? MSG_CAKE_FLOOR_LOCKED : ''}
                  >
                    <span className="cake-floor-btn-title">
                      {n} {n === 1 ? 'piso' : 'pisos'}
                    </span>
                    {totalLabel && (
                      <span className="cake-floor-btn-portions">
                        {totalLabel}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {floors > 1 && weddingPortions?.total.label && (
              <p className="cake-total-portions">
                <strong>{MSG_CAKE_TOTAL_PORTIONS}:</strong>{' '}
                {weddingPortions.total.label}
              </p>
            )}
            {portionTier === 'small' && (
              <p className="cake-floor-note">{MSG_CAKE_FLOOR_LOCKED}</p>
            )}
          </section>
        )}

        <section className="cake-modal-section cake-size-guide">
          <h3>
            {wedding
              ? MSG_CAKE_SIZE_GUIDE_WEDDING
              : MSG_CAKE_SIZE_GUIDE_BIRTHDAY}
          </h3>
          <table className="cake-guide-table">
            <thead>
              <tr>
                {wedding && <th>{MSG_CAKE_GUIDE_FLOOR}</th>}
                <th>{MSG_CAKE_GUIDE_DIAMETER}</th>
                <th>{MSG_CAKE_GUIDE_PORTIONS}</th>
              </tr>
            </thead>
            <tbody>
              {PORTION_TIERS.map((tier) => (
                <tr
                  key={tier.id}
                  className={
                    wedding && stackedTierIds.includes(tier.id)
                      ? 'highlight'
                      : !wedding && portionTier === tier.id
                        ? 'highlight'
                        : ''
                  }
                >
                  {wedding && <td>{tier.floorRole}</td>}
                  <td>{tier.diameter}</td>
                  <td>{tier.label}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <footer className="cake-modal-footer">
          <div className="cake-modal-summary">
            <span className="cake-config-summary">{configLabel}</span>
            <ProductPrice
              product={{
                price: configuredPrice,
                originalPrice: product.originalPrice,
                onSale: product.onSale,
              }}
              size="lg"
              isAuthenticated={isAuthenticated}
            />
          </div>
          <button
            type="button"
            className="btn-cake-add"
            onClick={handleAdd}
          >
            {MSG_CAKE_ADD} — {formatCLP(configuredPrice)}
          </button>
        </footer>
      </div>
    </div>
  );
};

export default CakeDetailModal;
