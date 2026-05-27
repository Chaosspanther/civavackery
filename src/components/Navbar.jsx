import React from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { MSG_WELCOME } from '../constants/auth';
import {
  SESSION_OPEN_HISTORY_KEY,
  NAV_OPEN_HISTORY_EVENT,
} from '../constants/orders';
import logoNav from '../../LOGOS/logobakery.png';
import './Navbar.css';

const openPurchaseHistory = (e) => {
  e.preventDefault();
  sessionStorage.setItem(SESSION_OPEN_HISTORY_KEY, '1');
  window.dispatchEvent(new Event(NAV_OPEN_HISTORY_EVENT));
};

const Navbar = () => {
  const { cartCount, openCart } = useCart();
  const { isAuthenticated, currentUser, isStaff, authReady, logout } =
    useAuth();

  return (
    <header className="navbar glass">
      <div className="navbar-container">
        <a href="#inicio" className="navbar-container-logo-link">
          <img
            src={logoNav}
            alt="Civa Bakery"
            className="navbar-container-logo"
          />
        </a>

        <nav className="navbar-links">
          <a href="#inicio">Inicio</a>
          <a href="#catalogo">Catálogo</a>
          <a href="#cuenta">
            {!authReady
              ? 'Cuenta…'
              : isAuthenticated
                ? 'Mi cuenta'
                : 'Ingresar'}
          </a>
          {authReady && isAuthenticated && (
            <a href="#cuenta" onClick={openPurchaseHistory}>
              Mis compras
            </a>
          )}
          <a href="#suscribete">Ofertas</a>
          {isStaff && (
            <a href="#admin" className="navbar-admin-link">
              Gestión pedidos
            </a>
          )}
          <a href="#contacto">Contacto</a>
        </nav>

        <div className="navbar-actions">
          {authReady && isAuthenticated && currentUser && (
            <div className="navbar-welcome">
              <span className="welcome-text">
                {MSG_WELCOME} {currentUser.name}
              </span>
              <button
                type="button"
                className="btn-logout"
                onClick={logout}
              >
                Salir
              </button>
            </div>
          )}

          <button
            type="button"
            className="navbar-cart"
            onClick={openCart}
            aria-label="Abrir carrito"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {cartCount > 0 && (
              <span className="cart-badge">{cartCount}</span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
