import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useCart from "../hooks/useCart";
import { createOrder } from "../services/orderService";
import { formatPrice } from "../utils/format";

const PHONE_REGEX = /^[0-9+\-\s]{10,15}$/;
const POSTAL_REGEX = /^\d{6}$/;

const FIELDS = [
  ["fullName", "Full name", "name"],
  ["phone", "Phone", "tel"],
  ["address", "Address", "street-address"],
  ["city", "City", "address-level2"],
  ["state", "State", "address-level1"],
  ["postalCode", "Postal code", "postal-code"],
];

export default function Checkout() {
  const { user } = useAuth();
  const { cartItems, totals, clearCart } = useCart();
  const navigate = useNavigate();
  const [placed, setPlaced] = useState(false);

  const [form, setForm] = useState({
    fullName: user?.name || "",
    phone: user?.phone || "",
    address: user?.address?.street || "",
    city: user?.address?.city || "",
    state: user?.address?.state || "",
    postalCode: user?.address?.postalCode || "",
  });
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Order place aagi cart clear aanadhum oru nodi flash aagaama
    if (placed) return null;

  if (cartItems.length === 0) {
    return (
      <div className="container">
        <h1>Checkout</h1>
        <div className="empty-cart">
          <p>Your cart is empty.</p>
          <Link to="/products" className="btn">Continue shopping</Link>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: "" }));
    setServerError("");
  };

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = "Full name is required";
    if (!PHONE_REGEX.test(form.phone.trim())) e.phone = "Enter a valid phone number (10 to 15 digits)";
    if (!form.address.trim()) e.address = "Address is required";
    if (!form.city.trim()) e.city = "City is required";
    if (!form.state.trim()) e.state = "State is required";
    if (!POSTAL_REGEX.test(form.postalCode.trim())) e.postalCode = "Postal code must be 6 digits";
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setSubmitting(true);
    setServerError("");

    try {
      // Product id + quantity mattum anuppurom. Price, total backend-la calculate aagum
      const order = await createOrder({
        items: cartItems.map((i) => ({ product: i._id, quantity: i.quantity })),
        shippingAddress: Object.fromEntries(
          Object.entries(form).map(([k, v]) => [k, v.trim()])
        ),
        paymentMethod,
      });

      setPlaced(true);
      clearCart();
      navigate(`/order-confirmation/${order._id}`, { replace: true });
    } catch (err) {
      setServerError(
        err.response?.data?.message || "Could not place the order. Check that the server is running."
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <h1>Checkout</h1>

      <div className="cart-layout">
        <form className="auth-card checkout-form" onSubmit={handleSubmit} noValidate>
          <h2>Shipping details</h2>

          {serverError && (
            <p className="form-error">
              {serverError} <Link to="/cart">Back to cart</Link>
            </p>
          )}

          {FIELDS.map(([name, label, autoComplete]) => (
            <label key={name} className="field">
              {label}
              <input
                name={name}
                value={form[name]}
                onChange={handleChange}
                autoComplete={autoComplete}
              />
              {errors[name] && <span className="field-error">{errors[name]}</span>}
            </label>
          ))}

          <h2>Payment method</h2>
          <label className="radio">
            <input
              type="radio"
              name="payment"
              value="cod"
              checked={paymentMethod === "cod"}
              onChange={() => setPaymentMethod("cod")}
            />
            Cash on Delivery
          </label>
          <label className="radio">
            <input
              type="radio"
              name="payment"
              value="demo_card"
              checked={paymentMethod === "demo_card"}
              onChange={() => setPaymentMethod("demo_card")}
            />
            Demo Card Payment (simulated, no real card needed)
          </label>

          <button className="btn btn-block" disabled={submitting}>
            {submitting ? "Placing order..." : "Place order"}
          </button>
        </form>

        <aside className="summary">
          <h2>Order summary</h2>
          {cartItems.map((item) => (
            <div key={item._id} className="summary-row">
              <span>{item.name} × {item.quantity}</span>
              <span>{formatPrice(item.price * item.quantity)}</span>
            </div>
          ))}
          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatPrice(totals.subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>{totals.shippingFee === 0 ? "Free" : formatPrice(totals.shippingFee)}</span>
          </div>
          <div className="summary-row summary-total">
            <span>Estimated total</span>
            <span>{formatPrice(totals.total)}</span>
          </div>
          <p className="muted">Final amount is confirmed by the server when you place the order.</p>
        </aside>
      </div>
    </div>
  );
}