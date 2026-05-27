/**
 * Utilidades de precios y ofertas de productos.
 */

export const isOnSale = (product) =>
  Boolean(product?.onSale && product?.originalPrice > product?.price);

export const canAccessSalePrice = (product, isAuthenticated) =>
  isOnSale(product) && Boolean(isAuthenticated);

/**
 * Precio que paga o ve el usuario según sesión.
 * @param {object} product
 * @param {boolean} isAuthenticated
 */
export const getEffectivePrice = (product, isAuthenticated) => {
  if (canAccessSalePrice(product, isAuthenticated)) {
    return product.price;
  }
  if (isOnSale(product)) {
    return product.originalPrice;
  }
  return product.price;
};

/**
 * Producto normalizado para agregar al carrito.
 * @param {object} product
 * @param {boolean} isAuthenticated
 */
export const getProductForCart = (product, isAuthenticated) => {
  const saleActive = canAccessSalePrice(product, isAuthenticated);
  return {
    ...product,
    price: getEffectivePrice(product, isAuthenticated),
    originalPrice: product.originalPrice,
    onSale: saleActive,
  };
};

export const getSalePercent = (product) => {
  if (!isOnSale(product)) return 0;
  return Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100,
  );
};
