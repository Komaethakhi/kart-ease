import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCategories, getProducts } from "../services/productService";
import ProductCard from "../components/ProductCard";
import useCart from "../hooks/useCart";
import { formatPrice } from "../utils/format";
import { FREE_SHIPPING_THRESHOLD } from "../utils/pricing";

const ICONS = {
  Electronics: "🎧",
  Clothing: "👕",
  "Home & Kitchen": "🍳",
  Books: "📚",
  Beauty: "💄",
  Sports: "🏏",
};

const initial = { items: [], loading: true, error: "" };

export default function Home() {
  const { addToCart } = useCart();
  const [categories, setCategories] = useState(initial);
  const [featured, setFeatured] = useState(initial);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const fail = (r, what) => ({
      items: [],
      loading: false,
      error: r.reason?.response?.data?.message || `Could not load ${what}. Check that the server is running.`,
    });

    // Rendu requests thaniya fail aagalaam, adhaan allSettled
    Promise.allSettled([
      getCategories(controller.signal),
      getProducts({ sort: "rating", limit: 8, inStock: true }, controller.signal),
    ]).then(([cats, prods]) => {
      if (controller.signal.aborted) return;

      setCategories(
        cats.status === "fulfilled"
          ? { items: cats.value, loading: false, error: "" }
          : fail(cats, "categories")
      );
      setFeatured(
        prods.status === "fulfilled"
          ? { items: prods.value.products, loading: false, error: "" }
          : fail(prods, "products")
      );
    });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 2500);
    return () => clearTimeout(t);
  }, [notice]);

  const handleAddToCart = (product) => {
    const result = addToCart(product, 1);
    setNotice(result.message);
  };

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <h1>Everything you need, delivered to your door</h1>
          <p>Shop electronics, fashion, home essentials, books and more at Kart-Ease.</p>
          <div className="details-actions">
            <Link to="/products" className="btn btn-light">Shop now</Link>
            <a href="#categories" className="btn btn-ghost">Browse categories</a>
          </div>
        </div>
      </section>

      <div className="container">
        <section id="categories" className="home-section">
          <h2>Shop by category</h2>

          {categories.loading && <p className="state">Loading categories...</p>}
          {!categories.loading && categories.error && <p className="state error">{categories.error}</p>}
          {!categories.loading && !categories.error && categories.items.length === 0 && (
            <p className="state">No categories available yet.</p>
          )}

          {!categories.loading && !categories.error && categories.items.length > 0 && (
            <div className="cat-grid">
              {categories.items.map((c) => (
                <Link key={c._id} to={`/products?category=${c._id}`} className="cat-card">
                  {c.image ? (
                    <img src={c.image} alt="" className="cat-img" />
                  ) : (
                    <span className="cat-icon" aria-hidden="true">{ICONS[c.name] || "🛍️"}</span>
                  )}
                  <strong>{c.name}</strong>
                  {c.description && <span className="muted">{c.description}</span>}
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="home-section">
          <div className="admin-head">
            <h2>Top rated products</h2>
            <Link to="/products" className="btn btn-outline">View all</Link>
          </div>

          {notice && <p className="notice">{notice}</p>}

          {featured.loading && <p className="state">Loading products...</p>}
          {!featured.loading && featured.error && <p className="state error">{featured.error}</p>}
          {!featured.loading && !featured.error && featured.items.length === 0 && (
            <p className="state">No products available right now.</p>
          )}

          {!featured.loading && !featured.error && featured.items.length > 0 && (
            <div className="grid">
              {featured.items.map((p) => (
                <ProductCard key={p._id} product={p} onAddToCart={handleAddToCart} />
              ))}
            </div>
          )}
        </section>

        <section className="home-section promo">
          <div>
            <h2>Free shipping on orders above {formatPrice(FREE_SHIPPING_THRESHOLD)}</h2>
            <p>Add a few more items to your cart and we deliver for free.</p>
          </div>
          <Link to="/products" className="btn">Start shopping</Link>
        </section>

        <section className="home-section feature-grid">
          <div className="feature">
            <strong>Cash on Delivery</strong>
            <span className="muted">Pay when your order arrives.</span>
          </div>
          <div className="feature">
            <strong>Track your order</strong>
            <span className="muted">See every status from pending to delivered.</span>
          </div>
          <div className="feature">
            <strong>Secure accounts</strong>
            <span className="muted">Passwords are hashed and never stored as plain text.</span>
          </div>
        </section>
      </div>
    </>
  );
}