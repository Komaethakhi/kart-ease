const FREE_SHIPPING_THRESHOLD = 1000;
const SHIPPING_FEE = 50;

const getUnitPrice = (p) =>
  p.discountPrice != null && p.discountPrice < p.price ? p.discountPrice : p.price;

const calculateTotals = (items) => {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingFee = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  return { subtotal, shippingFee, total: subtotal + shippingFee };
};

module.exports = { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, getUnitPrice, calculateTotals };