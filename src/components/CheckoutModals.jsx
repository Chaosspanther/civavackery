import React, { useState, useEffect } from 'react';
import {
  MSG_THANKS_TITLE,
  MSG_THANKS_BODY,
  MSG_THANKS_SUBSCRIBED,
  MSG_PRE_CHECKOUT_TITLE,
  MSG_PRE_CHECKOUT_BODY,
  MSG_INVOICE_TITLE,
  MSG_INVOICE_HINT,
  SUBSCRIBER_COUPON_CODE,
  INVOICE_BOLETA,
  INVOICE_FACTURA,
  getInvoiceEmailMessage,
} from '../constants/promo';
import {
  MSG_GUEST_THANKS_DELIVERY,
  MSG_GUEST_THANKS_WHATSAPP,
  MSG_ORDER_NUMBER_LABEL,
  MSG_WHATSAPP_CTA,
  MSG_TRACKING_HISTORY_HINT,
} from '../constants/orderTracking';
import OrderTracking from './OrderTracking';
import { buildOrderWhatsAppUrl } from '../utils/orderTracking';
import { getOrderDeliveryDisplay } from '../utils/deliverySchedule';
import {
  MSG_EMAIL_SENT,
  MSG_EMAIL_FAILED,
} from '../constants/email';
import { formatCLP } from '../utils/currency';
import './CheckoutModals.css';

export const SubscribeOfferModal = ({
  isOpen,
  onClose,
  onSubscribe,
  onContinue,
}) => {
  if (!isOpen) return null;

  return (
    <div className="checkout-modal-overlay" role="presentation">
      <div
        className="checkout-modal glass"
        role="dialog"
        aria-modal="true"
        aria-labelledby="subscribe-offer-title"
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Cerrar"
        >
          &times;
        </button>
        <span className="modal-badge">20% OFF</span>
        <h2 id="subscribe-offer-title">{MSG_PRE_CHECKOUT_TITLE}</h2>
        <p>{MSG_PRE_CHECKOUT_BODY}</p>
        <p className="modal-coupon-hint">
          Cupón: <strong>{SUBSCRIBER_COUPON_CODE}</strong>
        </p>
        <div className="modal-actions">
          <button
            type="button"
            className="btn-modal primary"
            onClick={onSubscribe}
          >
            Suscribirme y obtener descuento
          </button>
          <button
            type="button"
            className="btn-modal secondary"
            onClick={onContinue}
          >
            Continuar sin descuento
          </button>
        </div>
      </div>
    </div>
  );
};

export const InvoiceTypeModal = ({
  isOpen,
  onClose,
  onConfirm,
  subscriberEmail,
  isSubscribed,
  isProcessing = false,
}) => {
  const [invoiceType, setInvoiceType] = useState(INVOICE_BOLETA);
  const [email, setEmail] = useState(subscriberEmail || '');

  useEffect(() => {
    if (isOpen && subscriberEmail) {
      setEmail(subscriberEmail);
    }
  }, [isOpen, subscriberEmail]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const mail = (subscriberEmail || email).trim();
    if (!mail || isProcessing) return;
    await onConfirm({ invoiceType, email: mail });
  };

  const displayEmail = subscriberEmail || email;

  return (
    <div className="checkout-modal-overlay" role="presentation">
      <form
        className="checkout-modal glass invoice-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="invoice-title"
        onSubmit={handleSubmit}
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Cerrar"
        >
          &times;
        </button>
        <h2 id="invoice-title">{MSG_INVOICE_TITLE}</h2>
        <p>{MSG_INVOICE_HINT}</p>

        <div className="invoice-options" role="radiogroup" aria-label="Tipo de documento">
          <label
            className={`invoice-option ${invoiceType === INVOICE_BOLETA ? 'selected' : ''}`}
          >
            <input
              type="radio"
              name="invoiceType"
              value={INVOICE_BOLETA}
              checked={invoiceType === INVOICE_BOLETA}
              onChange={() => setInvoiceType(INVOICE_BOLETA)}
            />
            <span className="invoice-option-title">Boleta</span>
            <span className="invoice-option-desc">Consumidor final</span>
          </label>
          <label
            className={`invoice-option ${invoiceType === INVOICE_FACTURA ? 'selected' : ''}`}
          >
            <input
              type="radio"
              name="invoiceType"
              value={INVOICE_FACTURA}
              checked={invoiceType === INVOICE_FACTURA}
              onChange={() => setInvoiceType(INVOICE_FACTURA)}
            />
            <span className="invoice-option-title">Factura</span>
            <span className="invoice-option-desc">Empresa o con RUT</span>
          </label>
        </div>

        {isSubscribed && subscriberEmail ? (
          <p className="invoice-email-info">
            Enviaremos tu documento a:{' '}
            <strong>{subscriberEmail}</strong>
          </p>
        ) : (
          <div className="invoice-email-field">
            <label htmlFor="invoice-email">Correo para envío</label>
            <input
              id="invoice-email"
              type="email"
              placeholder="tu@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        )}

        <button
          type="submit"
          className="btn-modal primary"
          disabled={!displayEmail.trim() || isProcessing}
        >
          {isProcessing ? 'Enviando correo...' : 'Confirmar y pagar'}
        </button>
      </form>
    </div>
  );
};

export const ThankYouModal = ({
  isOpen,
  onClose,
  total,
  isSubscribed,
  isAuthenticated,
  invoiceType,
  invoiceEmail,
  lastOrder,
  emailSendStatus,
}) => {
  if (!isOpen) return null;

  const docLabel = invoiceType === INVOICE_FACTURA ? 'factura' : 'boleta';
  const emailMsg = (() => {
    if (!invoiceEmail) return null;
    if (emailSendStatus === 'sent') {
      return MSG_EMAIL_SENT;
    }
    if (emailSendStatus === 'failed') {
      return MSG_EMAIL_FAILED;
    }
    return getInvoiceEmailMessage(invoiceType, invoiceEmail);
  })();
  const orderNumber = lastOrder?.orderNumber;
  const deliveryInfo = lastOrder
    ? getOrderDeliveryDisplay(lastOrder)
    : null;
  const whatsappUrl = orderNumber
    ? buildOrderWhatsAppUrl(orderNumber)
    : null;

  return (
    <div className="checkout-modal-overlay" role="presentation">
      <div
        className={`checkout-modal glass thank-you-modal ${
          isAuthenticated ? 'thank-you-with-tracking' : ''
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="thank-you-title"
      >
        <div className="thank-you-icon" aria-hidden="true">
          ✓
        </div>
        <h2 id="thank-you-title">{MSG_THANKS_TITLE}</h2>
        <p>{MSG_THANKS_BODY}</p>
        {emailMsg && (
          <p
            className={`thank-you-invoice ${
              emailSendStatus === 'sent'
                ? 'email-sent'
                : emailSendStatus === 'failed'
                  ? 'email-failed'
                  : ''
            }`}
          >
            {emailMsg}
          </p>
        )}
        <p className="thank-you-doc-type">
          Documento emitido: <strong>{docLabel}</strong>
        </p>
        {isAuthenticated && lastOrder ? (
          <>
            <OrderTracking order={lastOrder} />
            <p className="thank-you-tracking-hint">
              {MSG_TRACKING_HISTORY_HINT}
            </p>
          </>
        ) : (
          <div className="thank-you-guest-box">
            {orderNumber && (
              <p className="thank-you-order-number">
                {MSG_ORDER_NUMBER_LABEL}:{' '}
                <strong>{orderNumber}</strong>
              </p>
            )}
            <p className="thank-you-guest-delivery">
              {deliveryInfo
                ? `${deliveryInfo.title}: ${deliveryInfo.detail}`
                : MSG_GUEST_THANKS_DELIVERY}
            </p>
            <p className="thank-you-guest-whatsapp">
              {MSG_GUEST_THANKS_WHATSAPP}
            </p>
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-modal whatsapp-cta"
              >
                {MSG_WHATSAPP_CTA}
              </a>
            )}
          </div>
        )}
        {isSubscribed && (
          <p className="thank-you-extra">{MSG_THANKS_SUBSCRIBED}</p>
        )}
        <p className="thank-you-total">
          Total pagado: <strong>{formatCLP(total)}</strong>
        </p>
        <button
          type="button"
          className="btn-modal primary"
          onClick={onClose}
        >
          Seguir explorando
        </button>
      </div>
    </div>
  );
};


