import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProductById } from "../services/productService";
import { formatPrice } from "../utils/format";
import { placeholderImage } from "../utils/placeholder";

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");
    setQuantity(1);
    setNotice("");

    getProductById(id, controller.signal)
      .then(setProduct)
      .catch((err) => {
        if (err.code === "ERR_CANCELED") return;
        setProduct(null);
        setError(
          err.response?.data?.message ||
            "Could not load this product. Check that the server is running."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id]);

  if (loading) return <div className="container"><p className="state">Loading product...</p></div>;

  if (error) {
    return (
      <div className="container">
        <p className="state error">{error}</p>
        <p className="state"><Link to="/products" className="btn">Back to products</Link></p>
      </div>
    );
  }

  const { name, description, brand, category, price, discountPrice, rating, stock, image } = product;
  const outOfStock = stock === 0;
  const hasDiscount = discountPrice != null && discountPrice < price;
  const discountPercent = hasDiscount ? Math.round(((price - discountPrice) / price) * 100) : 0;

  const changeQuantity = (value) => {
    const n = Number(value);
    if (Number.isNaN(n)) return;
    setQuantity(Math.min(Math.max(n, 1), stock)); // 1 to stock kulla mattum
    setNotice("");
  };

  const handleAddToCart = () => {
    // Step 6-la CartContext connect pannuvom
    setNotice(`${quantity} x ${name} ready. Cart Step 6-la connect aagum.`);
  };

  return (
    <div className="container">
      <p className="muted breadcrumb">
        <Link to="/products">Products</Link> / {category?.name} / {name}
      </p>

      <div className="details">
        <img
          src={image || placeholderImage(name)}
          alt={name}
          className="details-img"
          onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = placeholderImage(name);
          }}
        />

        <div className="details-info">
          <h1 className="details-title">{name}</h1>
          <p className="muted">{brand} · {category?.name}</p>
          <p className="rating">⭐ {rating.toFixed(1)} / 5</p>

          <p className="price details-price">
            {hasDiscount ? (
              <>
                <strong>{formatPrice(discountPrice)}</strong>
                <s className="muted">{formatPrice(price)}</s>
                <span className="badge">{discountPercent}% off</span>
              </>
            ) : (
              <strong>{formatPrice(price)}</strong>
            )}
          </p>

          <p className={outOfStock ? "stock out" : stock <= 10 ? "stock low" : "stock in"}>
            {outOfStock ? "Out of stock" : stock <= 10 ? `Only ${stock} left` : `In stock (${stock} available)`}
          </p>

          <p className="details-desc">{description}</p>

          {!outOfStock && (
            <div className="qty">
              <span>Quantity</span>
              <button className="btn btn-outline" onClick={() => changeQuantity(quantity - 1)} disabled={quantity <= 1}>
                −
              </button>
              <input
                type="number"
                min="1"
                max={stock}
                value={quantity}
                onChange={(e) => changeQuantity(e.target.value)}
              />
              <button className="btn btn-outline" onClick={() => changeQuantity(quantity + 1)} disabled={quantity >= stock}>
                +
              </button>
            </div>
          )}

          <div className="details-actions">
            <button className="btn" disabled={outOfStock} onClick={handleAddToCart}>
              {outOfStock ? "Out of stock" : "Add to cart"}
            </button>
            <Link to="/products" className="btn btn-outline">Continue shopping</Link>
          </div>

          {notice && <p className="notice">{notice}</p>}
        </div>
      </div>
    </div>
  );
}