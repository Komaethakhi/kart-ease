import { Link, useParams } from "react-router-dom";
import useOrder from "../hooks/useOrder";
import OrderSummary from "../components/OrderSummary";
import { formatDate, shortId } from "../utils/format";

export default function OrderConfirmation() {
  const { id } = useParams();
  const { order, loading, error } = useOrder(id);

  if (loading) return <div className="container"><p className="state">Loading your order...</p></div>;

  if (error) {
    return (
      <div className="container">
        <p className="state error">{error}</p>
        <p className="state"><Link to="/orders" className="btn">Go to my orders</Link></p>
      </div>
    );
  }

  const a = order.shippingAddress;

  return (
    <div className="container">
      <div className="success-banner">
        <h1>Order placed successfully 🎉</h1>
        <p>
          Order <strong>#{shortId(order._id)}</strong> on {formatDate(order.createdAt)}
        </p>
      </div>

      <div className="two-col">
        <OrderSummary order={order} />

        <section className="order-box">
          <h2>Delivery details</h2>
          <p className="no-gap">{a.fullName}</p>
          <p className="no-gap">{a.address}</p>
          <p className="no-gap">{a.city}, {a.state} {a.postalCode}</p>
          <p className="no-gap">Phone: {a.phone}</p>

          <h2>Payment</h2>
          <p className="no-gap">
            {order.paymentMethod === "cod" ? "Cash on Delivery" : "Demo Card Payment"} ({order.paymentStatus})
          </p>
        </section>
      </div>

      <div className="details-actions">
        <Link to={`/orders/${order._id}`} className="btn">View order</Link>
        <Link to="/products" className="btn btn-outline">Continue shopping</Link>
      </div>
    </div>
  );
}