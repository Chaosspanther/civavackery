import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useMemo,
  useCallback,
} from 'react';
import {
  SUBSCRIBER_COUPON_CODE,
  SUBSCRIBER_DISCOUNT_RATE,
  BIRTHDAY_COUPON_CODE,
  BIRTHDAY_DISCOUNT_RATE,
  BIRTHDAY_CAKE_CATEGORY,
  MAX_COUPON_DISCOUNT_CLP,
  STORAGE_SUBSCRIBER_KEY,
} from '../constants/promo';
import { useAuth } from './AuthContext';
import { isBirthdayMonth } from '../utils/birthday';
import {
  fetchRedeemedCoupons,
  normalizeCouponCode,
} from '../utils/couponRedemptions';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

const loadSubscriber = () => {
  try {
    const raw = localStorage.getItem(STORAGE_SUBSCRIBER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const saveSubscriber = (data) => {
  localStorage.setItem(STORAGE_SUBSCRIBER_KEY, JSON.stringify(data));
};

const removeSubscriberStorage = () => {
  localStorage.removeItem(STORAGE_SUBSCRIBER_KEY);
};

const applyCartDelta = (items, cartKey, delta) =>
  items
    .map((item) => {
      const key = item.cartKey ?? String(item.id);
      if (key !== cartKey) return item;
      return { ...item, quantity: item.quantity + delta };
    })
    .filter((item) => item.quantity > 0);

export const CartProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [subscriber, setSubscriber] = useState(null);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [redeemedCoupons, setRedeemedCoupons] = useState([]);

  useEffect(() => {
    setSubscriber(loadSubscriber());
  }, []);

  const refreshRedeemedCoupons = useCallback(async () => {
    if (!currentUser?.id) {
      setRedeemedCoupons([]);
      return;
    }
    const codes = await fetchRedeemedCoupons(currentUser.id);
    setRedeemedCoupons(codes);
  }, [currentUser?.id]);

  useEffect(() => {
    refreshRedeemedCoupons();
  }, [refreshRedeemedCoupons]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const groupedItems = useMemo(
    () =>
      cartItems.map((item) => ({
        cartKey: item.cartKey ?? String(item.id),
        id: item.id,
        name: item.name,
        price: item.price,
        originalPrice: item.originalPrice,
        image: item.image,
        category: item.category,
        configLabel: item.configLabel ?? null,
        quantity: item.quantity,
        lineTotal: item.price * item.quantity,
      })),
    [cartItems],
  );

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems],
  );

  const birthdaySubtotal = useMemo(
    () =>
      cartItems
        .filter((item) => item.category === BIRTHDAY_CAKE_CATEGORY)
        .reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems],
  );

  const rawDiscountAmount = useMemo(() => {
    if (appliedCoupon === SUBSCRIBER_COUPON_CODE) {
      return subtotal * SUBSCRIBER_DISCOUNT_RATE;
    }
    if (appliedCoupon === BIRTHDAY_COUPON_CODE) {
      return birthdaySubtotal * BIRTHDAY_DISCOUNT_RATE;
    }
    return 0;
  }, [appliedCoupon, subtotal, birthdaySubtotal]);

  const discountAmount = useMemo(() => {
    if (!appliedCoupon || rawDiscountAmount <= 0) {
      return 0;
    }
    return Math.min(rawDiscountAmount, MAX_COUPON_DISCOUNT_CLP);
  }, [appliedCoupon, rawDiscountAmount]);

  const isDiscountCapped = useMemo(
    () =>
      Boolean(appliedCoupon) &&
      rawDiscountAmount > MAX_COUPON_DISCOUNT_CLP,
    [appliedCoupon, rawDiscountAmount],
  );

  const discountPercent = useMemo(() => {
    if (appliedCoupon === SUBSCRIBER_COUPON_CODE) {
      return SUBSCRIBER_DISCOUNT_RATE;
    }
    if (appliedCoupon === BIRTHDAY_COUPON_CODE) {
      return BIRTHDAY_DISCOUNT_RATE;
    }
    return 0;
  }, [appliedCoupon]);

  const total = subtotal - discountAmount;

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  const getItemQuantity = useCallback(
    (cartKey) => {
      const item = cartItems.find(
        (i) => (i.cartKey ?? String(i.id)) === cartKey,
      );
      return item?.quantity ?? 0;
    },
    [cartItems],
  );

  const getProductQuantity = useCallback(
    (productId) =>
      cartItems
        .filter((i) => i.id === productId)
        .reduce((sum, i) => sum + i.quantity, 0),
    [cartItems],
  );

  const addToCart = useCallback((product) => {
    const cartKey = product.cartKey ?? String(product.id);
    setCartItems((prev) => {
      const existing = prev.find(
        (i) => (i.cartKey ?? String(i.id)) === cartKey,
      );
      if (existing) {
        return prev.map((i) =>
          (i.cartKey ?? String(i.id)) === cartKey
            ? { ...i, quantity: i.quantity + 1 }
            : i,
        );
      }
      return [
        ...prev,
        {
          cartKey,
          id: product.id,
          name: product.name,
          price: product.price,
          originalPrice: product.originalPrice,
          image: product.image,
          category: product.category,
          cakeConfig: product.cakeConfig ?? null,
          configLabel: product.configLabel ?? null,
          quantity: 1,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((idOrKey, delta, byProductId = false) => {
    setCartItems((prev) => {
      if (byProductId && delta < 0) {
        const target = [...prev]
          .reverse()
          .find((item) => item.id === idOrKey);
        if (!target) return prev;
        const key = target.cartKey ?? String(target.id);
        return applyCartDelta(prev, key, delta);
      }
      return applyCartDelta(prev, idOrKey, delta);
    });
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
    setAppliedCoupon(null);
  }, []);

  const clearSubscriber = useCallback(() => {
    removeSubscriberStorage();
    setSubscriber(null);
    setAppliedCoupon(null);
  }, []);

  const subscribe = useCallback((email, birthDate) => {
    const existing = loadSubscriber();
    const data = {
      email: email.trim().toLowerCase(),
      birthDate: birthDate || existing?.birthDate || null,
      subscribedAt: new Date().toISOString(),
      coupon: SUBSCRIBER_COUPON_CODE,
      birthdayCouponUnlocked: existing?.birthdayCouponUnlocked || false,
    };
    saveSubscriber(data);
    setSubscriber(data);
    return data;
  }, []);

  const unlockBirthdayCoupon = useCallback(() => {
    if (!subscriber?.birthDate) {
      return { ok: false, reason: 'no_birthdate' };
    }
    if (!isBirthdayMonth(subscriber.birthDate)) {
      return { ok: false, reason: 'not_birthday_month' };
    }
    const updated = {
      ...subscriber,
      birthdayCouponUnlocked: true,
    };
    saveSubscriber(updated);
    setSubscriber(updated);
    return { ok: true };
  }, [subscriber]);

  const isCouponRedeemed = useCallback(
    (couponCode) => redeemedCoupons.includes(couponCode),
    [redeemedCoupons],
  );

  const applyCoupon = useCallback(
    (code) => {
      const normalized = normalizeCouponCode(code);
      const previous = appliedCoupon;

      if (!normalized) {
        return code.trim()
          ? { ok: false, needsSubscribe: false }
          : { ok: false, needsSubscribe: false };
      }

      if (!currentUser?.id) {
        return { ok: false, needsLogin: true };
      }

      if (isCouponRedeemed(normalized)) {
        return { ok: false, reason: 'already_redeemed', coupon: normalized };
      }

      const buildSuccess = (newCode, type) => {
        if (previous === newCode) {
          return { ok: true, type, alreadyApplied: true };
        }
        setAppliedCoupon(newCode);
        return {
          ok: true,
          type,
          replaced: Boolean(previous && previous !== newCode),
          previousCoupon: previous,
        };
      };

      if (normalized === SUBSCRIBER_COUPON_CODE) {
        if (!subscriber) {
          return { ok: false, needsSubscribe: true };
        }
        return buildSuccess(SUBSCRIBER_COUPON_CODE, 'general');
      }

      if (normalized === BIRTHDAY_COUPON_CODE) {
        if (!subscriber) {
          return { ok: false, needsSubscribe: true };
        }
        if (!subscriber.birthdayCouponUnlocked) {
          return { ok: false, reason: 'not_unlocked' };
        }
        if (!isBirthdayMonth(subscriber.birthDate)) {
          return { ok: false, reason: 'not_birthday_month' };
        }
        if (birthdaySubtotal <= 0) {
          return { ok: false, reason: 'no_birthday_items' };
        }
        return buildSuccess(BIRTHDAY_COUPON_CODE, 'birthday');
      }

      return { ok: false, needsSubscribe: false };
    },
    [
      subscriber,
      birthdaySubtotal,
      appliedCoupon,
      currentUser?.id,
      isCouponRedeemed,
    ],
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  const isSubscribed = Boolean(subscriber);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        groupedItems,
        cartCount,
        subtotal,
        birthdaySubtotal,
        discountPercent,
        discountAmount,
        rawDiscountAmount,
        isDiscountCapped,
        total,
        appliedCoupon,
        redeemedCoupons,
        isCouponRedeemed,
        refreshRedeemedCoupons,
        isCartOpen,
        openCart,
        closeCart,
        addToCart,
        updateQuantity,
        getItemQuantity,
        getProductQuantity,
        clearCart,
        subscribe,
        clearSubscriber,
        unlockBirthdayCoupon,
        applyCoupon,
        removeCoupon,
        isSubscribed,
        subscriber,
        subscriberCoupon: SUBSCRIBER_COUPON_CODE,
        birthdayCoupon: BIRTHDAY_COUPON_CODE,
        setCartCount: () => {},
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
