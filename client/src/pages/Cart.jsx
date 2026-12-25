import { Link } from "react-router-dom";
import useCart from "../hooks/useCart";
import { formatPrice } from "../utils/format";
import { placeholderImage } from "../utils/placeholder";
import { FREE_SHIPPING_THRESHOLD } from "../utils/pricing";

export default function Cart() {
  const { cartItems, totals, increaseQuantity, decreaseQuantity, removeFromCart, clearCart } =
    useCart();

  if (cartItems.length === 0) {
    return (
      <div className="container">
        <h1>Your cart</h1>
        <div className="empty-cart">
          <p>Your cart is empty.</p>
          <Link to="/products" className="btn">Continue shopping</Link>
        </div>
      </div>
    );
  }

  const remainingForFree = FREE_SHIPPING_THRESHOLD - totals.subtotal;

  return (
    <div className="container">
      <h1>Your cart ({totals.itemCount} items)</h1>

      <div className="cart-layout">
        <section className="cart-items">
          {cartItems.map((item) => (
            <article key={item._id} className="cart-item">
              <Link to={`/products/${item._id}`}>
                <img
  src={item.image || placeholderImage(item.name)}
  alt={item.name}
  className="cart-img"
  onError={(e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = placeholderImage(item.name);
  }}
/>
              </Link>

              <div className="cart-info">
                <Link to={`/products/${item._id}`} className="cart-name">{item.name}</Link>
                <p className="muted">{item.brand}</p>
                <p>{formatPrice(item.price)} each</p>

                <div className="qty">
                  <button
                    className="btn btn-outline"
                    onClick={() => decreaseQuantity(item._id)}
                    disabled={item.quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="qty-value">{item.quantity}</span>
                  <button
                    className="btn btn-outline"
                    onClick={() => increaseQuantity(item._id)}
                    disabled={item.quantity >= item.stock}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                {item.quantity >= item.stock && (
                  <p className="stock low">Maximum available quantity reached</p>
                )}
              </div>

              <div className="cart-side">
                <strong>{formatPrice(item.price * item.quantity)}</strong>
                <button className="link-btn" onClick={() => removeFromCart(item._id)}>
                  Remove
                </button>
              </div>
            </article>
          ))}

          <button className="link-btn" onClick={clearCart}>Clear cart</button>
        </section>

        <aside className="summary">
          <h2>Order summary</h2>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatPrice(totals.subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>{totals.shippingFee === 0 ? "Free" : formatPrice(totals.shippingFee)}</span>
          </div>
          {remainingForFree > 0 && (
            <p className="muted">
              Add {formatPrice(remainingForFree)} more for free shipping
            </p>
          )}
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>{formatPrice(totals.total)}</span>
          </div>

          <Link to="/checkout" className="btn btn-block">Proceed to checkout</Link>
          <Link to="/products" className="btn btn-outline btn-block">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}