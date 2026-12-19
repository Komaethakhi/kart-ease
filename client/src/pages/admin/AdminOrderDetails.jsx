import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getOrderById } from "../../services/orderService";
import { updateOrderStatus } from "../../services/adminService";
import OrderSummary from "../../components/OrderSummary";
import StatusBadge from "../../components/StatusBadge";
import { capitalize, formatDate, shortId } from "../../utils/format";

const STEPS = ["pending", "confirmed", "processing", "shipped", "delivered"];

// Backend-la irukkura same rules. Idhu button-ah kaattura UX-ku mattum,
// real check backend-la dhaan nadakkum
const TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export default function AdminOrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");
    setActionError("");
    setNotice("");

    getOrderById(id, controller.signal)
      .then(setOrder)
      .catch((err) => {
        if (err.code === "ERR_CANCELED") return;
        setOrder(null);
        setError(err.response?.data?.message || "Could not load this order.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id]);

  const changeStatus = async (next) => {
    if (
      next === "cancelled" &&
      !window.confirm(
        "Cancel this order?\n\nThe ordered quantities will be added back to stock. This cannot be undone."
      )
    ) {
      return;
    }

    setUpdating(true);
    setActionError("");
    setNotice("");

    try {
      const updated = await updateOrderStatus(order._id, next);
      // PATCH response-la user populate aagala, so munnaadi irundha customer details-ah vechukkurom
      setOrder((prev) => ({ ...updated, user: prev.user }));
      setNotice(`Order marked as ${next}`);
    } catch (err) {
      setActionError(err.response?.data?.message || "Could not update the status.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <p className="state">Loading order...</p>;

  if (error) {
    return (
      <div>
        <p className="state error">{error}</p>
        <p className="state"><Link to="/admin/orders" className="btn">Back to orders</Link></p>
      </div>
    );
  }

  const a = order.shippingAddress;
  const nextStatuses = TRANSITIONS[order.orderStatus] || [];
  const cancelled = order.orderStatus === "cancelled";
  const currentStep = STEPS.indexOf(order.orderStatus);

  return (
    <div>
      <p className="muted breadcrumb">
        <Link to="/admin/orders">Orders</Link> / #{shortId(order._id)}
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

      <section className="order-box status-box">
        <h2>Update status</h2>

        {notice && <p className="notice">{notice}</p>}
        {actionError && <p className="form-error">{actionError}</p>}

        {nextStatuses.length === 0 ? (
          <p className="muted">No further changes are possible for this order.</p>
        ) : (
          <div className="status-actions">
            {nextStatuses.map((s) =>
              s === "cancelled" ? (
                <button
                  key={s}
                  className="btn btn-danger"
                  disabled={updating}
                  onClick={() => changeStatus(s)}
                >
                  Cancel order
                </button>
              ) : (
                <button key={s} className="btn" disabled={updating} onClick={() => changeStatus(s)}>
                  Mark as {capitalize(s)}
                </button>
              )
            )}
          </div>
        )}

        <p className="muted">Cash on Delivery orders become Paid when marked Delivered.</p>
      </section>

      <div className="two-col">
        <OrderSummary order={order} />

        <section className="order-box">
          <h2>Customer</h2>
          <p className="no-gap">{order.user?.name || "Deleted user"}</p>
          <p className="no-gap">{order.user?.email}</p>
          <p className="no-gap">Phone: {order.user?.phone || "Not added"}</p>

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