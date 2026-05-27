import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import {
  MSG_LOGIN_ERROR,
  MSG_EMAIL_EXISTS,
  MSG_WELCOME,
  MSG_EMAIL_CONFIRM,
  MSG_GOOGLE_ERROR,
  MSG_SUPABASE_NOT_CONFIGURED,
  MSG_AUTH_DIVIDER,
  MSG_GOOGLE_BUTTON,
  MIN_PASSWORD_LENGTH,
} from '../constants/auth';
import {
  MSG_TAB_PROFILE,
  MSG_TAB_HISTORY,
  SESSION_OPEN_HISTORY_KEY,
  NAV_OPEN_HISTORY_EVENT,
  HASH_ACCOUNT,
} from '../constants/orders';
import PurchaseHistory from './PurchaseHistory';
import './AuthSection.css';

const AuthSection = () => {
  const {
    register,
    login,
    signInWithGoogle,
    isAuthenticated,
    currentUser,
    isSupabaseConfigured,
  } = useAuth();
  const { subscribe } = useCart();
  const [mode, setMode] = useState('register');
  const [accountTab, setAccountTab] = useState('profile');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const wantsHistoryNav = useCallback(() => {
    if (sessionStorage.getItem(SESSION_OPEN_HISTORY_KEY) === '1') {
      return true;
    }
    const hash = window.location.hash.toLowerCase();
    if (hash.startsWith('#historial')) return true;
    if (hash.startsWith(HASH_ACCOUNT) && hash.includes('pedido=')) {
      return true;
    }
    return false;
  }, []);

  const scrollToAccountSection = useCallback(() => {
    requestAnimationFrame(() => {
      document.getElementById('cuenta')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  }, []);

  const goToPurchaseHistory = useCallback(() => {
    setAccountTab('history');
    scrollToAccountSection();
  }, [scrollToAccountSection]);

  const handleHistoryNavigation = useCallback(() => {
    if (!wantsHistoryNav()) return;

    sessionStorage.removeItem(SESSION_OPEN_HISTORY_KEY);

    if (isAuthenticated) {
      goToPurchaseHistory();
      return;
    }

    scrollToAccountSection();
  }, [
    isAuthenticated,
    wantsHistoryNav,
    goToPurchaseHistory,
    scrollToAccountSection,
  ]);

  useEffect(() => {
    handleHistoryNavigation();

    window.addEventListener('hashchange', handleHistoryNavigation);
    window.addEventListener(NAV_OPEN_HISTORY_EVENT, handleHistoryNavigation);

    return () => {
      window.removeEventListener('hashchange', handleHistoryNavigation);
      window.removeEventListener(NAV_OPEN_HISTORY_EVENT, handleHistoryNavigation);
    };
  }, [handleHistoryNavigation]);

  const syncSubscriber = (userEmail, userBirthDate) => {
    if (userEmail) {
      subscribe(userEmail, userBirthDate || null);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);
    const result = await register({ name, email, password, birthDate });
    setIsSubmitting(false);
    if (result.ok) {
      if (result.needsEmailConfirmation) {
        setSuccess(MSG_EMAIL_CONFIRM);
        setPassword('');
        return;
      }
      syncSubscriber(result.user.email, result.user.birthDate);
      setSuccess(`${MSG_WELCOME} ${result.user.name}`);
      setPassword('');
    } else if (result.error === 'not_configured') {
      setError(MSG_SUPABASE_NOT_CONFIGURED);
    } else if (result.error === 'email_exists') {
      setError(MSG_EMAIL_EXISTS);
    } else if (result.error === 'weak_password') {
      setError(
        `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
      );
    } else {
      setError('Completa todos los campos correctamente.');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);
    if (result.ok) {
      syncSubscriber(result.user.email, result.user.birthDate);
      setSuccess(`${MSG_WELCOME} ${result.user.name}`);
      setPassword('');
    } else if (result.error === 'not_configured') {
      setError(MSG_SUPABASE_NOT_CONFIGURED);
    } else {
      setError(MSG_LOGIN_ERROR);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setSuccess('');
    setIsSubmitting(true);
    const result = await signInWithGoogle();
    setIsSubmitting(false);
    if (!result.ok) {
      if (result.error === 'not_configured') {
        setError(MSG_SUPABASE_NOT_CONFIGURED);
      } else {
        setError(MSG_GOOGLE_ERROR);
      }
    }
  };

  if (isAuthenticated && currentUser) {
    return (
      <section id="cuenta" className="auth-section">
        <div className="auth-card glass auth-account-wide">
          <h2>{MSG_WELCOME} {currentUser.name}</h2>
          <p className="auth-email">{currentUser.email}</p>

          <div className="auth-tabs account-tabs">
            <button
              type="button"
              className={`auth-tab ${accountTab === 'profile' ? 'active' : ''}`}
              onClick={() => setAccountTab('profile')}
            >
              {MSG_TAB_PROFILE}
            </button>
            <button
              type="button"
              className={`auth-tab ${accountTab === 'history' ? 'active' : ''}`}
              onClick={goToPurchaseHistory}
            >
              {MSG_TAB_HISTORY}
            </button>
          </div>

          {accountTab === 'profile' ? (
            <div className="account-profile-panel">
              <p className="auth-hint">
                Tienes acceso a cupones y ofertas exclusivas.
              </p>
              <a href="#suscribete" className="auth-link-offers">
                Ver mis cupones
              </a>
            </div>
          ) : (
            <div className="account-history-panel">
              <PurchaseHistory />
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section id="cuenta" className="auth-section">
      <div className="auth-card glass">
        <h2>Mi cuenta Civa Bakery</h2>
        <p className="auth-lead">
          Regístrate o inicia sesión para cupones y compras.
        </p>

        {!isSupabaseConfigured && (
          <p className="auth-error" role="alert">
            {MSG_SUPABASE_NOT_CONFIGURED}
          </p>
        )}

        <button
          type="button"
          className="btn-auth btn-google"
          onClick={handleGoogleSignIn}
          disabled={isSubmitting || !isSupabaseConfigured}
        >
          <span className="btn-google-icon" aria-hidden="true">G</span>
          {MSG_GOOGLE_BUTTON}
        </button>

        <p className="auth-divider">
          <span>{MSG_AUTH_DIVIDER}</span>
        </p>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => { setMode('register'); setError(''); }}
          >
            Registrarse
          </button>
          <button
            type="button"
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => { setMode('login'); setError(''); }}
          >
            Iniciar sesión
          </button>
        </div>

        {mode === 'register' ? (
          <form className="auth-form" onSubmit={handleRegister}>
            <input
              type="text"
              placeholder="Nombre completo"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              aria-label="Nombre"
            />
            <input
              type="email"
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              aria-label="Correo"
            />
            <input
              type="password"
              placeholder={`Contraseña (mín. ${MIN_PASSWORD_LENGTH} caracteres)`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={MIN_PASSWORD_LENGTH}
              aria-label="Contraseña"
            />
            <label className="auth-label" htmlFor="auth-birthdate">
              Fecha de nacimiento (cupón cumpleaños)
            </label>
            <input
              id="auth-birthdate"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
              aria-label="Fecha de nacimiento"
            />
            <button
              type="submit"
              className="btn-auth primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              aria-label="Correo"
            />
            <input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              aria-label="Contraseña"
            />
            <button
              type="submit"
              className="btn-auth primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Ingresando…' : 'Iniciar sesión'}
            </button>
          </form>
        )}

        {error && <p className="auth-error" role="alert">{error}</p>}
        {success && <p className="auth-success" role="status">{success}</p>}
      </div>
    </section>
  );
};

export default AuthSection;
