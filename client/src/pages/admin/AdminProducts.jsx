import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  deleteProduct,
  getAdminCategories,
  getAdminProducts,
  updateProduct,
} from "../../services/adminService";
import useDebounce from "../../hooks/useDebounce";
import { formatPrice } from "../../utils/format";

const initialFilters = { search: "", category: "", status: "", lowStock: false };

function StockCell({ product, onSave, disabled }) {
  const [value, setValue] = useState(String(product.stock));
  const changed = value !== String(product.stock);
  const valid = /^\d+$/.test(value);

  return (
    <div className="stock-edit">
      <input
        type="number"
        min="0"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-label={`Stock for ${product.name}`}
      />
      {changed && (
        <button
          className="btn btn-outline btn-sm"
          disabled={!valid || disabled}
          onClick={() => onSave(product, Number(value))}
        >
          Save
        </button>
      )}
    </div>
  );
}

export default function AdminProducts() {
  const location = useLocation();

  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState({ products: [], total: 0, pages: 0, page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [reload, setReload] = useState(0);

  const debounced = useDebounce(filters, 400);

  const updateFilter = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };

  useEffect(() => {
    getAdminCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const params = { page, limit: 10 };
    if (debounced.search.trim()) params.search = debounced.search.trim();
    if (debounced.category) params.category = debounced.category;
    if (debounced.status) params.status = debounced.status;
    if (debounced.lowStock) params.lowStock = true;

    setLoading(true);
    setError("");

    getAdminProducts(params, controller.signal)
      .then((res) => {
        // Last page-la irukkura last product-ah delete pannina munnaadi page-ku po
        if (res.products.length === 0 && page > 1) {
          setPage(page - 1);
          return;
        }
        setData(res);
      })
      .catch((err) => {
        if (err.code === "ERR_CANCELED") return;
        setError(err.response?.data?.message || "Could not load products.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [debounced, page, reload]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(t);
  }, [notice]);

  const runAction = async (product, action, message) => {
    setBusyId(product._id);
    setActionError("");
    setNotice("");

    try {
      await action();
      setNotice(message);
      setReload((n) => n + 1);
    } catch (err) {
      setActionError(err.response?.data?.message || "Action failed. Try again.");
    } finally {
      setBusyId("");
    }
  };

  const toggleActive = (p) =>
    runAction(
      p,
      () => updateProduct(p._id, { isActive: !p.isActive }),
      `${p.name} is now ${p.isActive ? "inactive" : "active"}`
    );

  const saveStock = (p, stock) =>
    runAction(p, () => updateProduct(p._id, { stock }), `Stock updated for ${p.name}`);

  const remove = (p) => {
    const ok = window.confirm(
      `Delete "${p.name}" permanently?\n\nPast orders keep their saved copy, but deactivating is safer.`
    );
    if (!ok) return;
    runAction(p, () => deleteProduct(p._id), `${p.name} deleted`);
  };

  const clearFilters = () => {
    setFilters(initialFilters);
    setPage(1);
  };

  return (
    <div>
      <div className="admin-head">
        <h1>Products</h1>
        <Link to="/admin/products/new" className="btn">+ Add product</Link>
      </div>

      {notice && <p className="notice">{notice}</p>}
      {actionError && <p className="form-error">{actionError}</p>}

      <section className="filters">
        <input
          type="search"
          placeholder="Search name or brand..."
          value={filters.search}
          onChange={(e) => updateFilter("search", e.target.value)}
        />

        <select value={filters.category} onChange={(e) => updateFilter("category", e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>

        <select value={filters.status} onChange={(e) => updateFilter("status", e.target.value)}>
          <option value="">All status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <label className="check">
          <input
            type="checkbox"
            checked={filters.lowStock}
            onChange={(e) => updateFilter("lowStock", e.target.checked)}
          />
          Low stock only
        </label>

        <button className="btn btn-outline" onClick={clearFilters}>Clear</button>
      </section>

      {loading && data.products.length === 0 && <p className="state">Loading products...</p>}

      {!loading && error && <p className="state error">{error}</p>}

      {!loading && !error && data.products.length === 0 && (
        <p className="state">No products match these filters.</p>
      )}

      {!error && data.products.length > 0 && (
        <>
          <p className="muted">{data.total} products</p>

          <div className={loading ? "table-wrap faded" : "table-wrap"}>
            <table className="table table-wide">
              <thead>
                <tr>
                  <th></th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.products.map((p) => {
                  const busy = busyId === p._id;
                  const hasDiscount = p.discountPrice != null && p.discountPrice < p.price;

                  return (
                    <tr key={p._id}>
                      <td><img className="thumb" src={p.image} alt="" /></td>
                      <td>
                        {p.name}
                        <br />
                        <span className="muted">{p.brand}</span>
                      </td>
                      <td>{p.category?.name}</td>
                      <td>
                        {hasDiscount ? (
                          <>
                            <strong>{formatPrice(p.discountPrice)}</strong>{" "}
                            <s className="muted">{formatPrice(p.price)}</s>
                          </>
                        ) : (
                          <strong>{formatPrice(p.price)}</strong>
                        )}
                      </td>
                      <td><StockCell product={p} onSave={saveStock} disabled={busy} /></td>
                      <td>
                        <span className={`status ${p.isActive ? "status-delivered" : "status-cancelled"}`}>
                          {p.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <Link to={`/admin/products/${p._id}/edit`} className="btn btn-outline btn-sm">
                            Edit
                          </Link>
                          <button
                            className="btn btn-outline btn-sm"
                            disabled={busy}
                            onClick={() => toggleActive(p)}
                          >
                            {p.isActive ? "Deactivate" : "Activate"}
                          </button>
                          <button className="link-btn" disabled={busy} onClick={() => remove(p)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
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