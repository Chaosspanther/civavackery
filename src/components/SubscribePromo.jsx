import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { MSG_AUTH_REQUIRED } from '../constants/auth';
import {
  MSG_SUBSCRIBE_OFFER,
  SUBSCRIBER_COUPON_CODE,
  BIRTHDAY_COUPON_CODE,
  MSG_BIRTHDAY_NEAR,
  MSG_BIRTHDAY_COUPON_UNLOCKED,
  MSG_BIRTHDAY_COUPON_WAIT,
  MSG_COUPON_USED_BADGE,
} from '../constants/promo';
import {
  isNearBirthday,
  isBirthdayMonth,
  getBirthdayMonthName,
} from '../utils/birthday';
import './SubscribePromo.css';

const SubscribePromo = () => {
  const {
    unlockBirthdayCoupon,
    isSubscribed,
    subscriber,
    isCouponRedeemed,
  } = useCart();
  const { isAuthenticated } = useAuth();
  const [birthdayMsg, setBirthdayMsg] = useState('');

  const birthDateValue = subscriber?.birthDate;
  const nearBirthday = birthDateValue && isNearBirthday(birthDateValue);
  const inBirthdayMonth =
    birthDateValue && isBirthdayMonth(birthDateValue);
  const monthName = birthDateValue
    ? getBirthdayMonthName(birthDateValue)
    : '';

  const handleUnlockBirthday = () => {
    const result = unlockBirthdayCoupon();
    if (result.ok) {
      setBirthdayMsg(MSG_BIRTHDAY_COUPON_UNLOCKED);
    } else if (result.reason === 'not_birthday_month') {
      setBirthdayMsg(
        `${MSG_BIRTHDAY_COUPON_WAIT} (${monthName}).`,
      );
    }
  };

  const hasUnlockedBirthday =
    subscriber?.birthdayCouponUnlocked && inBirthdayMonth;

  const civa20Used = isCouponRedeemed(SUBSCRIBER_COUPON_CODE);
  const cumpleUsed = isCouponRedeemed(BIRTHDAY_COUPON_CODE);

  if (!isAuthenticated) {
    return (
      <section id="suscribete" className="subscribe-promo">
        <div className="subscribe-card glass subscribe-auth-prompt">
          <h2>Ofertas exclusivas para miembros</h2>
          <p>{MSG_AUTH_REQUIRED}</p>
          <a href="#cuenta" className="btn-subscribe-promo auth-redirect-btn">
            Registrarse o iniciar sesión
          </a>
        </div>
      </section>
    );
  }

  return (
    <section id="suscribete" className="subscribe-promo">
      <div className="subscribe-card glass">
        <div className="subscribe-main">
          <span className="subscribe-tag">20% OFF</span>
          <h2>Tus cupones de suscriptor</h2>
          <p className="subscribe-lead">
            Beneficios activos con tu cuenta registrada.
          </p>

          <div
            className={`subscribe-coupon-box ${civa20Used ? 'coupon-used' : ''}`}
          >
            <p className="coupon-label">Cupón general:</p>
            <code className="coupon-code">{SUBSCRIBER_COUPON_CODE}</code>
            {civa20Used ? (
              <span className="coupon-used-badge">{MSG_COUPON_USED_BADGE}</span>
            ) : (
              <p className="coupon-hint">
                20% de descuento en el carrito (máx. $80.000). Una vez por cuenta.
              </p>
            )}
            {subscriber?.email && (
              <p className="subscribe-email">
                Cuenta: {subscriber.email}
              </p>
            )}
          </div>

          {nearBirthday && (
            <div className="birthday-promo-box">
              <span className="birthday-promo-badge">15% OFF</span>
              <p className="birthday-promo-text">{MSG_BIRTHDAY_NEAR}</p>
              {inBirthdayMonth ? (
                hasUnlockedBirthday ? (
                  <div
                    className={`birthday-coupon-active ${cumpleUsed ? 'coupon-used' : ''}`}
                  >
                    <code>{BIRTHDAY_COUPON_CODE}</code>
                    {cumpleUsed ? (
                      <span className="coupon-used-badge">
                        {MSG_COUPON_USED_BADGE}
                      </span>
                    ) : (
                      <p>
                        Válido en {monthName}, tortas de cumpleaños. Máx. $80.000.
                        Una vez por cuenta.
                      </p>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn-birthday-coupon"
                    onClick={handleUnlockBirthday}
                  >
                    Obtener cupón
                  </button>
                )
              ) : (
                <p className="birthday-promo-wait">
                  Podrás obtener tu cupón en {monthName} (mes de tu
                  cumpleaños).
                </p>
              )}
              {birthdayMsg && (
                <p className="birthday-promo-msg" role="status">
                  {birthdayMsg}
                </p>
              )}
            </div>
          )}

          <p className="subscribe-offer-msg">{MSG_SUBSCRIBE_OFFER}</p>
        </div>

        <div className="subscribe-visual" aria-hidden="true">
          <div className="discount-circle">
            <span className="discount-num">20%</span>
            <span className="discount-text">descuento</span>
          </div>
          <p>Catálogo con {SUBSCRIBER_COUPON_CODE}</p>
          {nearBirthday && (
            <p className="visual-birthday">+ 15% tortas cumpleaños</p>
          )}
        </div>
      </div>
    </section>
  );
};

export default SubscribePromo;


