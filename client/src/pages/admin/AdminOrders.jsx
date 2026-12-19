import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAdminOrders } from "../../services/adminService";
import useDebounce from "../../hooks/useDebounce";
import StatusBadge from "../../components/StatusBadge";
import { capitalize, formatDate, formatPrice, shortId } from "../../utils/format";

const STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
const initialFilters = { search: "", status: "" };

export default function AdminOrders() {
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ orders: [], total: 0, pages: 0, page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const debounced = useDebounce(filters, 400);

  const updateFilter = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };

  useEffect(() => {
    const controller = new AbortController();

    const params = { page, limit: 10 };
    if (debounced.search.trim()) params.search = debounced.search.trim();
    if (debounced.status) params.status = debounced.status;

    setLoading(true);
    setError("");

    getAdminOrders(params, controller.signal)
      .then(setData)
      .catch((err) => {
        if (err.code === "ERR_CANCELED") return;
        setError(err.response?.data?.message || "Could not load orders.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [debounced, page]);

  const clearFilters = () => {
    setFilters(initialFilters);
    setPage(1);
  };

  return (
    <div>
      <h1>Orders</h1>

      <section className="filters">
        <input
          type="search"
          placeholder="Search customer name, phone or full order ID..."
          value={filters.search}
          onChange={(e) => updateFilter("search", e.target.value)}
        />

        <select value={filters.status} onChange={(e) => updateFilter("status", e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{capitalize(s)}</option>
          ))}
        </select>

        <button className="btn btn-outline" onClick={clearFilters}>Clear</button>
      </section>

      {loading && data.orders.length === 0 && <p className="state">Loading orders...</p>}

      {!loading && error && <p className="state error">{error}</p>}

      {!loading && !error && data.orders.length === 0 && (
        <p className="state">No orders match these filters.</p>
      )}

      {!error && data.orders.length > 0 && (
        <>
          <p className="muted">{data.total} orders</p>

          <div className={loading ? "table-wrap faded" : "table-wrap"}>
            <table className="table table-wide">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {data.orders.map((o) => (
                  <tr key={o._id}>
                    <td>#{shortId(o._id)}</td>
                    <td>
                      {o.user?.name || "Deleted user"}
                      <br />
                      <span className="muted">{o.user?.email}</span>
                    </td>
                    <td>{formatDate(o.createdAt)}</td>
                    <td>{o.items.reduce((sum, i) => sum + i.quantity, 0)}</td>
                    <td>{formatPrice(o.totalAmount)}</td>
                    <td>{capitalize(o.paymentStatus)}</td>
                    <td><StatusBadge status={o.orderStatus} /></td>
                    <td>
                      <Link to={`/admin/orders/${o._id}`} className="btn btn-outline btn-sm">View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data.pages > 1 && (
            <div className="pagination">
              <button className="btn btn-outline" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                Prev
              </button>
              <span>Page {data.page} of {data.pages}</span>
              <button
                className="btn btn-outline"
                disabled={page >= data.pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}