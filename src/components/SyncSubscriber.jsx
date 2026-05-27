import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

/** Sincroniza cupones con sesión activa; limpia al cerrar sesión. */
const SyncSubscriber = () => {
  const { currentUser, isAuthenticated, authReady } = useAuth();
  const { subscribe, clearSubscriber } = useCart();

  useEffect(() => {
    if (!authReady) return;

    if (isAuthenticated && currentUser?.email) {
      subscribe(currentUser.email, currentUser.birthDate || null);
    } else {
      clearSubscriber();
    }
  }, [
    authReady,
    isAuthenticated,
    currentUser,
    subscribe,
    clearSubscriber,
  ]);

  return null;
};

export default SyncSubscriber;
