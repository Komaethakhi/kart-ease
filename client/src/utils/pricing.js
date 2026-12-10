export const FREE_SHIPPING_THRESHOLD = 1000;
export const SHIPPING_FEE = 50;

// Discount irundha adhu dhaan unit price
export const getUnitPrice = (p) =>
  p.discountPrice != null && p.discountPrice < p.price ? p.discountPrice : p.price;

export const calculateTotals = (items) => {
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingFee =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  return { itemCount, subtotal, shippingFee, total: subtotal + shippingFee };
};