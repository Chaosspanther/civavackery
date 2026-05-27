import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import {
  isOnSale,
  getEffectivePrice,
  getProductForCart,
} from '../utils/productPrice';
import {
  isConfigurableCake,
  MSG_CAKE_FROM_PRICE,
  MSG_CAKE_CUSTOMIZE,
} from '../constants/cakes';
import { getCakeFromPrice } from '../utils/cakePricing';
import QuantityControls from './QuantityControls';
import ProductPrice from './ProductPrice';
import CakeDetailModal from './CakeDetailModal';
import { formatCLP } from '../utils/currency';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const { addToCart, updateQuantity, getProductQuantity, openCart } =
    useCart();
  const { isAuthenticated } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);

  const isCake = isConfigurableCake(product);
  const quantity = getProductQuantity(product.id);
  const onSale = isOnSale(product);
  const effectivePrice = getEffectivePrice(product, isAuthenticated);
  const displayFromPrice = isCake
    ? getCakeFromPrice(product, isAuthenticated)
    : effectivePrice;

  const handleIncrease = (e) => {
    e.stopPropagation();
    if (isCake) {
      setModalOpen(true);
      return;
    }
    addToCart(getProductForCart(product, isAuthenticated));
    openCart();
  };

  const handleDecrease = (e) => {
    e.stopPropagation();
    updateQuantity(product.id, -1);
  };

  const openCakeModal = () => {
    if (isCake) setModalOpen(true);
  };

  const handleCardClick = () => {
    if (isCake) setModalOpen(true);
  };

  return (
    <>
      <div
        className={`product-card glass ${isCake ? 'product-card-cake' : ''}`}
        onClick={handleCardClick}
        onKeyDown={(e) => {
          if (isCake && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            setModalOpen(true);
          }
        }}
        role={isCake ? 'button' : undefined}
        tabIndex={isCake ? 0 : undefined}
      >
        <div className="product-image-container">
          {onSale && (
            <span
              className={`sale-badge ${
                !isAuthenticated ? 'sale-badge-locked' : ''
              }`}
            >
              {isAuthenticated ? 'OFERTA' : 'OFERTA *'}
            </span>
          )}
          <img src={product.image} alt={product.name} />

          <div className="product-overlay">
            <p className="product-description">{product.description}</p>
            <div className="product-badges">
              <span className="badge category-badge">{product.category}</span>
              <span className="badge material-badge">{product.material}</span>
            </div>
            {isCake && (
              <span className="cake-overlay-cta">{MSG_CAKE_CUSTOMIZE}</span>
            )}
          </div>
        </div>

        <div className="product-info">
          <h3>{product.name}</h3>
          <div className="product-footer">
            <div className="product-price-block">
              {isCake && (
                <span className="product-from-label">
                  {MSG_CAKE_FROM_PRICE}{' '}
                </span>
              )}
              <ProductPrice
                product={
                  isCake
                    ? {
                        ...product,
                        price: displayFromPrice,
                      }
                    : product
                }
                size="md"
                isAuthenticated={isAuthenticated}
                showRegisterHint
              />
            </div>
            {isCake ? (
              <button
                type="button"
                className="btn-customize-cake"
                onClick={(e) => {
                  e.stopPropagation();
                  openCakeModal();
                }}
              >
                {MSG_CAKE_CUSTOMIZE}
              </button>
            ) : (
              <QuantityControls
                quantity={quantity}
                onIncrease={handleIncrease}
                onDecrease={handleDecrease}
                size="sm"
                label={`Cantidad de ${product.name}`}
              />
            )}
          </div>
          {quantity > 0 && (
            <p className="product-in-cart">
              En carrito: {quantity}
              {!isCake && ` · ${formatCLP(effectivePrice * quantity)}`}
            </p>
          )}
        </div>
      </div>

      {isCake && (
        <CakeDetailModal
          product={product}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
};

export default ProductCard;
