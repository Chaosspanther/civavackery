import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { saveOrder } from '../utils/orderHistory';
import { generateOrderNumber } from '../utils/orderTracking';
import { sendOrderConfirmationEmail } from '../utils/sendOrderEmail';
import {
  MSG_COUPON_SUCCESS,
  MSG_COUPON_INVALID,
  MSG_COUPON_NEED_LOGIN,
  SUBSCRIBER_COUPON_CODE,
  BIRTHDAY_COUPON_CODE,
  MSG_BIRTHDAY_CART_SUCCESS,
  MSG_BIRTHDAY_CART_NO_ITEMS,
  MSG_BIRTHDAY_CART_WRONG_MONTH,
  MSG_ONE_COUPON_ONLY,
  MSG_COUPON_ALREADY_APPLIED,
  MSG_COUPON_ALREADY_REDEEMED,
  MSG_COUPON_DISCOUNT_CAPPED,
} from '../constants/promo';
import { markCouponRedeemed } from '../utils/couponRedemptions';
import {
  SubscribeOfferModal,
  InvoiceTypeModal,
  ThankYouModal,
} from './CheckoutModals';
import DeliveryScheduleModal from './DeliveryScheduleModal';
import QuantityControls from './QuantityControls';
import ProductPrice from './ProductPrice';
import { formatCLP } from '../utils/currency';
import './CartSidebar.css';

const scrollToAccount = () => {
  const el = document.getElementById('cuenta');
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

const CartSidebar = () => {
  const {
    isCartOpen,
    closeCart,
    cartCount,
    subtotal,
    discountAmount,
    discountPercent,
    total,
    appliedCoupon,
    groupedItems,
    updateQuantity,
    addToCart,
    applyCoupon,
    removeCoupon,
    clearCart,
    isSubscribed,
    subscriber,
    subscriberCoupon,
    birthdayCoupon,
    isDiscountCapped,
    refreshRedeemedCoupons,
  } = useCart();
  const { isAuthenticated, currentUser } = useAuth();

  const [discountCode, setDiscountCode] = useState('');
  const [discountMessage, setDiscountMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [showSubscribeModal, setShowSubscribeModal] = useState(false);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [pendingDelivery, setPendingDelivery] = useState(null);
  const [showThankYouModal, setShowThankYouModal] = useState(false);
  const [lastPurchaseTotal, setLastPurchaseTotal] = useState(0);
  const [wasSubscribedOnPurchase, setWasSubscribedOnPurchase] =
    useState(false);
  const [lastInvoiceType, setLastInvoiceType] = useState('boleta');
  const [lastInvoiceEmail, setLastInvoiceEmail] = useState('');
  const [lastOrder, setLastOrder] = useState(null);
  const [isProcessingPurchase, setIsProcessingPurchase] = useState(false);
  const [emailSendStatus, setEmailSendStatus] = useState(null);

  const handleApplyDiscount = (e) => {
    e.preventDefault();
    const result = applyCoupon(discountCode);
    if (result.ok) {
      if (result.alreadyApplied) {
        setDiscountMessage(MSG_COUPON_ALREADY_APPLIED);
      } else if (result.replaced) {
        setDiscountMessage(
          `${MSG_ONE_COUPON_ONLY} (${result.previousCoupon} → ${discountCode.trim().toUpperCase()})`,
        );
      } else {
        setDiscountMessage(
          result.type === 'birthday'
            ? MSG_BIRTHDAY_CART_SUCCESS
            : MSG_COUPON_SUCCESS,
        );
      }
      setMessageType('success');
      setDiscountCode(discountCode.trim().toUpperCase());
    } else if (result.needsLogin || result.needsSubscribe) {
      setDiscountMessage(MSG_COUPON_NEED_LOGIN);
      setMessageType('error');
    } else if (result.reason === 'already_redeemed') {
      setDiscountMessage(MSG_COUPON_ALREADY_REDEEMED);
      setMessageType('error');
    } else if (result.reason === 'not_unlocked') {
      setDiscountMessage(
        `Obtén ${BIRTHDAY_COUPON_CODE} en la sección Suscríbete.`,
      );
      setMessageType('error');
    } else if (result.reason === 'not_birthday_month') {
      setDiscountMessage(MSG_BIRTHDAY_CART_WRONG_MONTH);
      setMessageType('error');
    } else if (result.reason === 'no_birthday_items') {
      setDiscountMessage(MSG_BIRTHDAY_CART_NO_ITEMS);
      setMessageType('error');
    } else if (discountCode.trim() === '') {
      setDiscountMessage('');
      setMessageType('');
    } else {
      setDiscountMessage(MSG_COUPON_INVALID);
      setMessageType('error');
    }
  };

  const discountLabel =
    appliedCoupon === BIRTHDAY_COUPON_CODE
      ? `Descuento (${BIRTHDAY_COUPON_CODE} 15% tortas cumpleaños)`
      : `Descuento (${subscriberCoupon} 20%)`;

  const openDeliveryStep = () => {
    setPendingDelivery(null);
    setShowDeliveryModal(true);
  };

  const handleDeliveryConfirm = (delivery) => {
    setPendingDelivery(delivery);
    setShowDeliveryModal(false);
    setShowInvoiceModal(true);
  };

  const completePurchase = async ({ invoiceType, email }) => {
    setIsProcessingPurchase(true);
    const orderNumber = generateOrderNumber();
    const createdAt = new Date().toISOString();
    const cartItems = groupedItems.map((item) => ({
      id: item.id,
      name: item.name,
      config: item.configLabel,
      price: item.price,
      quantity: item.quantity,
      lineTotal: item.lineTotal,
    }));
    const orderPayload = {
      orderNumber,
      createdAt,
      items: cartItems,
      subtotal,
      discountAmount,
      appliedCoupon: appliedCoupon || null,
      total,
      invoiceType,
      invoiceEmail: email,
      delivery: pendingDelivery,
    };

    const emailResult = await sendOrderConfirmationEmail({
      toEmail: email,
      customerName: currentUser?.name,
      orderNumber,
      invoiceType,
      orderTotal: total,
      items: cartItems,
      delivery: pendingDelivery,
    });
    setEmailSendStatus(
      emailResult.ok
        ? 'sent'
        : emailResult.reason === 'not_configured'
          ? 'not_configured'
          : 'failed',
    );

    if (currentUser?.id && groupedItems.length > 0) {
      const saved = await saveOrder(currentUser.id, orderPayload);
      setLastOrder(saved || orderPayload);
      if (appliedCoupon) {
        await markCouponRedeemed(
          currentUser.id,
          appliedCoupon,
          saved?.id ?? null,
        );
        await refreshRedeemedCoupons();
      }
    } else {
      setLastOrder(orderPayload);
    }

    setLastPurchaseTotal(total);
    setWasSubscribedOnPurchase(isSubscribed);
    setLastInvoiceType(invoiceType);
    setLastInvoiceEmail(email);
    setIsProcessingPurchase(false);
    setShowInvoiceModal(false);
    setPendingDelivery(null);
    setShowThankYouModal(true);
    clearCart();
    setDiscountCode('');
    setDiscountMessage('');
    closeCart();
  };

  const handleCheckout = () => {
    if (!isAuthenticated || !isSubscribed) {
      setShowSubscribeModal(true);
      return;
    }
    openDeliveryStep();
  };

  const handleSubscribeRedirect = () => {
    setShowSubscribeModal(false);
    closeCart();
    scrollToAccount();
  };

  const handleContinueWithoutDiscount = () => {
    setShowSubscribeModal(false);
    openDeliveryStep();
  };

  const handleCloseThankYou = () => {
    setShowThankYouModal(false);
    setEmailSendStatus(null);
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
    setDiscountCode('');
    setDiscountMessage('');
    setMessageType('');
  };

  const hasDiscount = discountPercent > 0 && discountAmount > 0;

  return (
    <>
      <div
        className={`cart-overlay ${isCartOpen ? 'active' : ''}`}
        onClick={closeCart}
        aria-hidden={!isCartOpen}
      />

      <aside
        className={`cart-sidebar glass ${isCartOpen ? 'open' : ''}`}
        aria-label="Carrito de compras"
      >
        <div className="cart-header">
          <h2>Tu Carrito ({cartCount})</h2>
          <button
            type="button"
            className="close-cart-btn"
            onClick={closeCart}
            aria-label="Cerrar carrito"
          >
            &times;
          </button>
        </div>

        <div className="cart-body">
          {cartCount === 0 ? (
            <div className="empty-cart">
              <p>Tu carrito está vacío.</p>
              <button
                type="button"
                className="btn-continue"
                onClick={closeCart}
              >
                Continuar comprando
              </button>
              {!isAuthenticated && (
                <a href="#cuenta" className="cart-subscribe-link">
                  Inicia sesión para cupones y 20% OFF
                </a>
              )}
            </div>
          ) : (
            <div className="cart-content">
              <div className="cart-items">
                {groupedItems.map((item) => (
                  <div key={item.cartKey} className="cart-item">
                    <div className="item-info">
                      <h4>{item.name}</h4>
                      {item.configLabel && (
                        <p className="item-config">{item.configLabel}</p>
                      )}
                      <div className="item-desc">
                        <ProductPrice
                          product={{
                            price: item.price,
                            originalPrice: item.originalPrice,
                            onSale: Boolean(
                              item.originalPrice &&
                                item.originalPrice > item.price,
                            ),
                          }}
                          size="xs"
                          layout="stack"
                        />
                        <span className="item-unit"> c/u</span>
                      </div>
                      <QuantityControls
                        quantity={item.quantity}
                        onIncrease={() =>
                          addToCart({
                            cartKey: item.cartKey,
                            id: item.id,
                            name: item.name,
                            price: item.price,
                            originalPrice: item.originalPrice,
                            image: item.image,
                            category: item.category,
                            configLabel: item.configLabel,
                          })
                        }
                        onDecrease={() =>
                          updateQuantity(item.cartKey, -1)
                        }
                        size="sm"
                        label={`Cantidad ${item.name}`}
                      />
                    </div>
                    <div className="item-price">
                      {formatCLP(item.lineTotal)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-summary">
                {appliedCoupon ? (
                  <div className="applied-coupon-box">
                    <span className="applied-coupon-label">
                      Cupón activo: <strong>{appliedCoupon}</strong>
                    </span>
                    <button
                      type="button"
                      className="btn-remove-coupon"
                      onClick={handleRemoveCoupon}
                    >
                      Quitar cupón
                    </button>
                  </div>
                ) : (
                  <form className="discount-form" onSubmit={handleApplyDiscount}>
                    <input
                      type="text"
                      placeholder={`Un cupón: ${subscriberCoupon} o ${birthdayCoupon}`}
                      value={discountCode}
                      onChange={(e) => setDiscountCode(e.target.value)}
                      aria-label="Código de descuento"
                    />
                    <button type="submit">Aplicar</button>
                  </form>
                )}

                <p className="cart-one-coupon-hint">
                  Solo puedes usar un cupón por compra.
                </p>

                {!isAuthenticated && (
                  <p className="cart-coupon-hint">
                    <a href="#cuenta">Inicia sesión</a> para usar cupones
                    como {subscriberCoupon} o {birthdayCoupon}.
                  </p>
                )}

                {discountMessage && (
                  <p className={`discount-message ${messageType}`}>
                    {discountMessage}
                  </p>
                )}

                <div className="summary-breakdown">
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>{formatCLP(subtotal)}</span>
                  </div>
                  {hasDiscount && (
                    <>
                      <div className="summary-row discount">
                        <span>{discountLabel}</span>
                        <span>-{formatCLP(discountAmount)}</span>
                      </div>
                      {isDiscountCapped && (
                        <p className="cart-coupon-cap-hint">
                          {MSG_COUPON_DISCOUNT_CAPPED}
                        </p>
                      )}
                    </>
                  )}
                  <div className="summary-row total">
                    <span>Total a pagar</span>
                    <span>{formatCLP(total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-checkout"
                  onClick={handleCheckout}
                >
                  Proceder al pago — {formatCLP(total)}
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>

      <SubscribeOfferModal
        isOpen={showSubscribeModal}
        onClose={() => setShowSubscribeModal(false)}
        onSubscribe={handleSubscribeRedirect}
        onContinue={handleContinueWithoutDiscount}
      />

      <DeliveryScheduleModal
        isOpen={showDeliveryModal}
        onClose={() => setShowDeliveryModal(false)}
        onConfirm={handleDeliveryConfirm}
      />

      <InvoiceTypeModal
        isOpen={showInvoiceModal}
        onClose={() => {
          setShowInvoiceModal(false);
        }}
        onConfirm={completePurchase}
        subscriberEmail={subscriber?.email}
        isSubscribed={isSubscribed}
        isProcessing={isProcessingPurchase}
      />

      <ThankYouModal
        isOpen={showThankYouModal}
        onClose={handleCloseThankYou}
        total={lastPurchaseTotal}
        isSubscribed={wasSubscribedOnPurchase}
        isAuthenticated={isAuthenticated}
        invoiceType={lastInvoiceType}
        invoiceEmail={lastInvoiceEmail}
        lastOrder={lastOrder}
        emailSendStatus={emailSendStatus}
      />
    </>
  );
};

export default CartSidebar;



