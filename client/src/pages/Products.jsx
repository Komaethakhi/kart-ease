import { useEffect, useState } from "react";
import { getProducts, getCategories } from "../services/productService";
import ProductCard from "../components/ProductCard";
import useDebounce from "../hooks/useDebounce";
import useCart from "../hooks/useCart";

const initialFilters = {
  search: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  inStock: false,
  sort: "newest",
};

export default function Products() {
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState({ products: [], total: 0, pages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToCart } = useCart();
  const [notice, setNotice] = useState("");

  const handleAddToCart = (product) => {
    const result = addToCart(product, 1);
    setNotice(result.message);
  };

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 2500);
    return () => clearTimeout(t);
  }, [notice]);

  const debounced = useDebounce(filters, 400);

  const updateFilter = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const params = { page, limit: 12, sort: debounced.sort };
    if (debounced.search.trim()) params.search = debounced.search.trim();
    if (debounced.category) params.category = debounced.category;
    if (debounced.minPrice !== "") params.minPrice = debounced.minPrice;
    if (debounced.maxPrice !== "") params.maxPrice = debounced.maxPrice;
    if (debounced.inStock) params.inStock = true;

    setLoading(true);
    setError("");

    getProducts(params, controller.signal)
      .then(setData)
      .catch((err) => {
        if (err.code === "ERR_CANCELED") return;
        setError(
          err.response?.data?.message ||
            "Could not load products. Check that the server is running."
        );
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
    <div className="container">
      <h1>Products</h1>

      {notice && <p className="notice">{notice}</p>}

      <section className="filters">
        <input
          type="search"
          placeholder="Search products..."
          value={filters.search}
          onChange={(e) => updateFilter("search", e.target.value)}
        />

        <select value={filters.category} onChange={(e) => updateFilter("category", e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>

        <input
          type="number"
          min="0"
          placeholder="Min ₹"
          value={filters.minPrice}
          onChange={(e) => updateFilter("minPrice", e.target.value)}
        />
        <input
          type="number"
          min="0"
          placeholder="Max ₹"
          value={filters.maxPrice}
          onChange={(e) => updateFilter("maxPrice", e.target.value)}
        />

        <select value={filters.sort} onChange={(e) => updateFilter("sort", e.target.value)}>
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Highest Rated</option>
          <option value="name_asc">Name: A to Z</option>
        </select>

        <label className="check">
          <input
            type="checkbox"
            checked={filters.inStock}
            onChange={(e) => updateFilter("inStock", e.target.checked)}
          />
          In stock only
        </label>

        <button className="btn btn-outline" onClick={clearFilters}>Clear</button>
      </section>

      {loading && <p className="state">Loading products...</p>}

      {!loading && error && <p className="state error">{error}</p>}

      {!loading && !error && data.products.length === 0 && (
        <p className="state">No products match your search.</p>
      )}

      {!loading && !error && data.products.length > 0 && (
        <>
          <p className="muted">{data.total} products found</p>
          <div className="grid">
            {data.products.map((p) => (
              <ProductCard key={p._id} product={p} onAddToCart={handleAddToCart} />
            ))}
          </div>

          {data.pages > 1 && (
            <div className="pagination">
              <button className="btn btn-outline" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                Prev
              </button>
              <span>Page {data.page} of {data.pages}</span>
              <button className="btn btn-outline" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}