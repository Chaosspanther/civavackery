import React from 'react';
import {
  isOnSale,
  canAccessSalePrice,
  getSalePercent,
} from '../utils/productPrice';
import { formatCLP } from '../utils/currency';
import {
  MSG_SALE_REQUIRES_LOGIN,
  MSG_SALE_REGISTER_LINK,
  MSG_SALE_OFFER_PRICE_LABEL,
} from '../constants/sales';
import './ProductPrice.css';

const ProductPrice = ({
  product,
  size = 'md',
  layout = 'inline',
  isAuthenticated = false,
  showRegisterHint = false,
}) => {
  const onSale = isOnSale(product);
  const hasSaleAccess = canAccessSalePrice(product, isAuthenticated);

  if (!onSale) {
    return (
      <span className={`product-price-only price-${size}`}>
        {formatCLP(product.price)}
      </span>
    );
  }

  if (!hasSaleAccess) {
    return (
      <div
        className={`product-price-block price-${size} layout-${layout} guest-sale`}
      >
        <span className="product-price-only price-guest-regular">
          {formatCLP(product.originalPrice)}
        </span>
        {showRegisterHint && (
          <p className="sale-register-hint">
            {MSG_SALE_REQUIRES_LOGIN}{' '}
            <a href="#cuenta">{MSG_SALE_REGISTER_LINK}</a>
            <span className="sale-offer-teaser">
              {MSG_SALE_OFFER_PRICE_LABEL}:{' '}
              <strong>{formatCLP(product.price)}</strong>
            </span>
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={`product-price-block price-${size} layout-${layout}`}>
      <span className="price-before" aria-label="Precio anterior">
        {formatCLP(product.originalPrice)}
      </span>
      <span className="price-after" aria-label="Precio oferta">
        {formatCLP(product.price)}
      </span>
      <span className="price-discount-tag">-{getSalePercent(product)}%</span>
    </div>
  );
};

export default ProductPrice;
