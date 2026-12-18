import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyOrders } from "../services/orderService";
import StatusBadge from "../components/StatusBadge";
import { capitalize, formatDate, formatPrice, shortId } from "../utils/format";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    getMyOrders(controller.signal)
      .then(setOrders)
      .catch((err) => {
        if (err.code === "ERR_CANCELED") return;
        setError(err.response?.data?.message || "Could not load your orders.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  return (
    <div className="container">
      <h1>My orders</h1>

      {loading && <p className="state">Loading your orders...</p>}
      {!loading && error && <p className="state error">{error}</p>}

      {!loading && !error && orders.length === 0 && (
        <div className="empty-cart">
          <p>You have not placed any orders yet.</p>
          <Link to="/products" className="btn">Start shopping</Link>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td>#{shortId(o._id)}</td>
                  <td>{formatDate(o.createdAt)}</td>
                  <td>{o.items.reduce((sum, i) => sum + i.quantity, 0)}</td>
                  <td>{formatPrice(o.totalAmount)}</td>
                  <td>{capitalize(o.paymentStatus)}</td>
                  <td><StatusBadge status={o.orderStatus} /></td>
                  <td><Link to={`/orders/${o._id}`} className="btn btn-outline">View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}