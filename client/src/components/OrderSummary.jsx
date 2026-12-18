import { formatPrice } from "../utils/format";

export default function OrderSummary({ order }) {
  return (
    <section className="order-box">
      <h2>Items</h2>

      {order.items.map((item) => (
        <div key={item.product} className="order-line">
          <span>
            {item.productName} × {item.quantity}
            <span className="muted"> ({formatPrice(item.price)} each)</span>
          </span>
          <span>{formatPrice(item.price * item.quantity)}</span>
        </div>
      ))}

      <div className="order-line order-sub">
        <span>Subtotal</span>
        <span>{formatPrice(order.subtotal)}</span>
      </div>
      <div className="order-line">
        <span>Shipping</span>
        <span>{order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}</span>
      </div>
      <div className="order-line summary-total">
        <span>Total</span>
        <span>{formatPrice(order.totalAmount)}</span>
      </div>
    </section>
  );
}