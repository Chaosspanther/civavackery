/** Cupón y mensajes de promoción por suscripción. */

export const SUBSCRIBER_COUPON_CODE = 'CIVA20';

export const SUBSCRIBER_DISCOUNT_RATE = 0.2;

export const BIRTHDAY_COUPON_CODE = 'CUMPLE15';

export const BIRTHDAY_DISCOUNT_RATE = 0.15;

export const BIRTHDAY_CAKE_CATEGORY = 'Tortas para Cumpleaños';

export const BIRTHDAY_NEAR_DAYS = 14;

/** Tope máximo de descuento por cupón (CLP). */
export const MAX_COUPON_DISCOUNT_CLP = 80000;

export const STORAGE_SUBSCRIBER_KEY = 'civabakery_subscriber';

export const MSG_BIRTHDAY_NEAR =
  '¡Tu cumpleaños está cerca! Tienes 15% de descuento en ' +
  'tortas de cumpleaños durante tu mes especial.';

export const MSG_BIRTHDAY_COUPON_UNLOCKED =
  'Cupón CUMPLE15 activo. Válido solo en tu mes de cumpleaños ' +
  'y en tortas de cumpleaños.';

export const MSG_BIRTHDAY_COUPON_WAIT =
  'Tu cupón estará disponible durante tu mes de cumpleaños.';

export const MSG_BIRTHDAY_CART_SUCCESS =
  '¡Cupón CUMPLE15 aplicado! 15% OFF en tortas de cumpleaños.';

export const MSG_BIRTHDAY_CART_NO_ITEMS =
  'Agrega una torta de cumpleaños al carrito para usar CUMPLE15.';

export const MSG_BIRTHDAY_CART_WRONG_MONTH =
  'CUMPLE15 solo es válido durante tu mes de cumpleaños.';

export const MSG_SUBSCRIBE_OFFER =
  'Obtén ofertas de 20% de descuento en nuestro catálogo ' +
  'por suscribirte a la página.';

export const MSG_COUPON_SUCCESS =
  '¡Cupón aplicado! 20% de descuento en tu pedido.';

export const MSG_ONE_COUPON_ONLY =
  'Solo puedes usar un cupón por compra. Se reemplazó el anterior.';

export const MSG_COUPON_ALREADY_APPLIED =
  'Este cupón ya está aplicado en tu carrito.';

export const MSG_COUPON_ALREADY_REDEEMED =
  'Ya utilizado: este cupón solo se puede usar una vez por cuenta.';

export const MSG_COUPON_DISCOUNT_CAPPED =
  'El descuento de este cupón tiene un máximo de $80.000 por compra.';

export const MSG_COUPON_USED_BADGE = 'Ya utilizado';

export const MSG_COUPON_INVALID =
  'Cupón inválido. Suscríbete para recibir el código CIVA20.';

export const MSG_COUPON_NEED_LOGIN =
  'Debes iniciar sesión para usar cupones.';

export const MSG_SUBSCRIBE_SUCCESS =
  '¡Gracias por suscribirte! Usa el cupón CIVA20 en tu carrito.';

export const MSG_THANKS_TITLE = '¡Gracias por tu compra!';

export const MSG_THANKS_BODY =
  'Esperamos que vuelvas pronto. Sigue disfrutando de ' +
  'nuestras ofertas al mantenerte suscrito.';

export const MSG_THANKS_SUBSCRIBED =
  'Como suscriptor, recibirás promociones exclusivas y ' +
  'descuentos en tu correo.';

export const MSG_PRE_CHECKOUT_TITLE =
  '¿Quieres un 20% de descuento?';

export const MSG_PRE_CHECKOUT_BODY =
  'Suscríbete gratis antes de pagar y obtén el cupón CIVA20 ' +
  'para ahorrar en este pedido y en futuras compras.';

export const INVOICE_BOLETA = 'boleta';

export const INVOICE_FACTURA = 'factura';

export const MSG_INVOICE_TITLE = '¿Cómo deseas tu documento?';

export const MSG_INVOICE_HINT =
  'Selecciona boleta o factura. Te enviaremos el documento por correo.';

export const getInvoiceEmailMessage = (type, email) => {
  const doc = type === INVOICE_FACTURA ? 'factura' : 'boleta';
  return (
    `Te enviamos un correo con tu ${doc} a: ${email}. ` +
    'Revisa también tu carpeta de spam.'
  );
};
