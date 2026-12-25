import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import useOrder from "../hooks/useOrder";
import { cancelOrder } from "../services/orderService";
import OrderSummary from "../components/OrderSummary";
import StatusBadge from "../components/StatusBadge";
import { capitalize, formatDate, shortId } from "../utils/format";

const STEPS = ["pending", "confirmed", "processing", "shipped", "delivered"];
const CANCELLABLE = ["pending", "confirmed"]; // Backend-layum same rule

export default function OrderDetails() {
  const { id } = useParams();
  const { order: fetched, loading, error } = useOrder(id);
  const [updated, setUpdated] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [actionError, setActionError] = useState("");

  if (loading) return <div className="container"><p className="state">Loading order...</p></div>;

  if (error) {
    return (
      <div className="container">
        <p className="state error">{error}</p>
        <p className="state"><Link to="/orders" className="btn">Back to my orders</Link></p>
      </div>
    );
  }

  const order = updated || fetched;
  const a = order.shippingAddress;
  const cancelled = order.orderStatus === "cancelled";
  const currentStep = STEPS.indexOf(order.orderStatus);
  const canCancel = CANCELLABLE.includes(order.orderStatus);

  const handleCancel = async () => {
    if (!window.confirm("Cancel this order?\n\nThis cannot be undone.")) return;

    setCancelling(true);
    setActionError("");

    try {
      setUpdated(await cancelOrder(order._id));
    } catch (err) {
      setActionError(err.response?.data?.message || "Could not cancel the order.");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="container">
      <p className="muted breadcrumb">
        <Link to="/orders">My orders</Link> / #{shortId(order._id)}
      </p>

      <div className="order-head">
        <h1>Order #{shortId(order._id)}</h1>
        <StatusBadge status={order.orderStatus} />
      </div>
      <p className="muted">Placed on {formatDate(order.createdAt)}</p>

      {cancelled ? (
        <p className="form-error">This order was cancelled.</p>
      ) : (
        <ol className="tracker">
          {STEPS.map((step, index) => (
            <li key={step} className={index <= currentStep ? "tracker-step done" : "tracker-step"}>
              {capitalize(step)}
            </li>
          ))}
        </ol>
      )}

      {actionError && <p className="form-error">{actionError}</p>}

      {canCancel && (
        <section className="order-box cancel-box">
          <p className="no-gap">
            Changed your mind? You can cancel this order until it starts processing.
          </p>
          <button className="btn btn-danger" disabled={cancelling} onClick={handleCancel}>
            {cancelling ? "Cancelling..." : "Cancel order"}
          </button>
        </section>
      )}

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
            {order.paymentMethod === "cod" ? "Cash on Delivery" : "Demo Card Payment"}
          </p>
          <p className="no-gap">Status: {capitalize(order.paymentStatus)}</p>
        </section>
      </div>
    </div>
  );
}