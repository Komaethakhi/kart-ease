import { useEffect, useState } from "react";
import { getAdminStats } from "../../services/adminService";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import { formatDate, formatPrice, shortId } from "../../utils/format";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    getAdminStats(controller.signal)
      .then(setData)
      .catch((err) => {
        if (err.code === "ERR_CANCELED") return;
        setError(err.response?.data?.message || "Could not load dashboard data.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  if (loading) return <p className="state">Loading dashboard...</p>;
  if (error) return <p className="state error">{error}</p>;

  const { stats, lowStockProducts, recentOrders } = data;

  return (
    <div>
      <h1>Dashboard</h1>

      <div className="stat-grid">
        <StatCard label="Total products" value={stats.totalProducts} />
        <StatCard label="Total customers" value={stats.totalCustomers} />
        <StatCard label="Total orders" value={stats.totalOrders} />
        <StatCard label="Total sales" value={formatPrice(stats.totalSales)} hint="Cancelled orders not counted" />
        <StatCard label="Pending orders" value={stats.pendingOrders} tone={stats.pendingOrders > 0 ? "warn" : ""} />
        <StatCard
          label="Low-stock products"
          value={stats.lowStockCount}
          hint={`${stats.outOfStockCount} out of stock (limit: ${stats.lowStockThreshold} units)`}
          tone={stats.lowStockCount > 0 ? "danger" : ""}
        />
      </div>

      <h2 className="admin-h2">Low-stock products</h2>
      {lowStockProducts.length === 0 ? (
        <p className="state">All products are well stocked.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Brand</th>
                <th>Stock</th>
                <th>Listing</th>
              </tr>
            </thead>
            <tbody>
              {lowStockProducts.map((p) => (
                <tr key={p._id}>
                  <td>{p.name}</td>
                  <td>{p.brand}</td>
                  <td className={p.stock === 0 ? "stock out" : "stock low"}>
                    {p.stock === 0 ? "Out of stock" : p.stock}
                  </td>
                  <td>{p.isActive ? "Active" : "Inactive"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="admin-h2">Recent orders</h2>
      {recentOrders.length === 0 ? (
        <p className="state">No orders yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((o) => (
                <tr key={o._id}>
                  <td>#{shortId(o._id)}</td>
                  <td>{o.user?.name || "Deleted user"}</td>
                  <td>{formatDate(o.createdAt)}</td>
                  <td>{formatPrice(o.totalAmount)}</td>
                  <td><StatusBadge status={o.orderStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}