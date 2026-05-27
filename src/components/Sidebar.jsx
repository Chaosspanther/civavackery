import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import ProductPrice from './ProductPrice';
import { MSG_SALE_SIDEBAR_HINT, MSG_SALE_REGISTER_LINK } from '../constants/sales';
import './Sidebar.css';

const Sidebar = ({
  categories,
  materials,
  saleProducts,
  activeCategory,
  setActiveCategory,
  activeMaterial,
  setActiveMaterial,
  isMobileOpen,
  closeMobileSidebar,
}) => {
  const { isAuthenticated } = useAuth();
  const [sidebarTab, setSidebarTab] = useState('categorias');

  useEffect(() => {
    if (activeCategory === 'Ofertas') {
      setSidebarTab('ofertas');
    }
  }, [activeCategory]);

  const categoryFilters = categories.filter((cat) => cat !== 'Ofertas');

  const handleSelectCategory = (cat) => {
    setActiveCategory(cat);
    closeMobileSidebar?.();
  };

  const handleShowAllOffers = () => {
    setActiveCategory('Ofertas');
    closeMobileSidebar?.();
  };

  return (
    <>
      <div
        className={`sidebar-overlay ${isMobileOpen ? 'active' : ''}`}
        onClick={closeMobileSidebar}
      />

      <aside className={`sidebar glass ${isMobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header mobile-only">
          <h3>Filtros</h3>
          <button type="button" onClick={closeMobileSidebar}>
            &times;
          </button>
        </div>

        <div className="sidebar-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={sidebarTab === 'categorias'}
            className={sidebarTab === 'categorias' ? 'active' : ''}
            onClick={() => setSidebarTab('categorias')}
          >
            Categorías
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={sidebarTab === 'ofertas'}
            className={sidebarTab === 'ofertas' ? 'active' : ''}
            onClick={() => setSidebarTab('ofertas')}
          >
            Ofertas
            {saleProducts.length > 0 && (
              <span className="tab-badge">{saleProducts.length}</span>
            )}
          </button>
        </div>

        {sidebarTab === 'categorias' ? (
          <>
            <div className="filter-group">
              <h3>Categorías</h3>
              <ul className="filter-list">
                {categoryFilters.map((cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      className={activeCategory === cat ? 'active' : ''}
                      onClick={() => handleSelectCategory(cat)}
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="filter-group">
              <h3>Ingredientes / Material</h3>
              <ul className="filter-list">
                {materials.map((mat) => (
                  <li key={mat}>
                    <button
                      type="button"
                      className={activeMaterial === mat ? 'active' : ''}
                      onClick={() => setActiveMaterial(mat)}
                    >
                      {mat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </>
        ) : (
          <div className="filter-group offers-panel">
            <h3>Precios en oferta</h3>
            {!isAuthenticated && (
              <p className="offers-login-banner">
                {MSG_SALE_SIDEBAR_HINT}{' '}
                <a href="#cuenta">{MSG_SALE_REGISTER_LINK}</a>
              </p>
            )}
            <p className="offers-hint">
              {isAuthenticated
                ? 'Antes y después del descuento en cada producto.'
                : 'Precio habitual sin cuenta. Regístrate para el rebajado.'}
            </p>
            <ul className="offers-list">
              {saleProducts.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    className="offer-item"
                    onClick={handleShowAllOffers}
                  >
                    <span className="offer-name">{product.name}</span>
                    <ProductPrice
                      product={product}
                      size="xs"
                      layout="stack"
                      isAuthenticated={isAuthenticated}
                      showRegisterHint={!isAuthenticated}
                    />
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="btn-all-offers"
              onClick={handleShowAllOffers}
            >
              Ver todas en el catálogo
            </button>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
