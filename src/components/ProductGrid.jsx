import React from 'react';
import { useAuth } from '../context/AuthContext';
import ProductCard from './ProductCard';
import {
  MSG_SALE_CATALOG_BANNER,
  MSG_SALE_REGISTER_LINK,
} from '../constants/sales';
import './ProductGrid.css';

const ProductGrid = ({ products, activeCategory, activeMaterial }) => {
  const { isAuthenticated } = useAuth();
  // Enhanced filtering logic
  const filteredProducts = products.filter(product => {
    const matchCategory =
      activeCategory === 'Todos' ||
      (activeCategory === 'Ofertas' && product.onSale) ||
      product.category === activeCategory;
    const matchMaterial = activeMaterial === 'Todos' || product.material === activeMaterial;
    return matchCategory && matchMaterial;
  });

  const showOffersBanner =
    activeCategory === 'Ofertas' && !isAuthenticated;

  return (
    <div className="product-grid-container">
      {showOffersBanner && (
        <p className="catalog-offers-banner glass">
          {MSG_SALE_CATALOG_BANNER}{' '}
          <a href="#cuenta">{MSG_SALE_REGISTER_LINK}</a>
        </p>
      )}
      {filteredProducts.length === 0 ? (
        <div className="no-products">
          <h3>No se encontraron productos</h3>
          <p>Intenta ajustar tus filtros para ver más resultados.</p>
        </div>
      ) : (
        <div className="product-grid">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductGrid;
