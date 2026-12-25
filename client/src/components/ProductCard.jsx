import { Link } from "react-router-dom";
import { formatPrice } from "../utils/format";
import { placeholderImage } from "../utils/placeholder";

export default function ProductCard({ product, onAddToCart }) {
  const { _id, name, brand, category, price, discountPrice, rating, stock, image } = product;
  const outOfStock = stock === 0;
  const hasDiscount = discountPrice != null && discountPrice < price;

  return (
    <article className="card">
      <Link to={`/products/${_id}`}>
        <img
          src={image || placeholderImage(name)}
          alt={name}
          className="card-img"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = placeholderImage(name);
          }}
        />
      </Link>
      <div className="card-body">
        <p className="muted">{brand} · {category?.name}</p>
        <h3 className="card-title">{name}</h3>
        <p className="rating">⭐ {rating.toFixed(1)}</p>

        <p className="price">
          {hasDiscount ? (
            <>
              <strong>{formatPrice(discountPrice)}</strong>
              <s className="muted">{formatPrice(price)}</s>
            </>
          ) : (
            <strong>{formatPrice(price)}</strong>
          )}
        </p>

        <p className={outOfStock ? "stock out" : stock <= 10 ? "stock low" : "stock in"}>
          {outOfStock ? "Out of stock" : stock <= 10 ? `Only ${stock} left` : "In stock"}
        </p>

        <div className="card-actions">
          <Link to={`/products/${_id}`} className="btn btn-outline">View details</Link>
          <button
            className="btn"
            disabled={outOfStock}
            onClick={() => onAddToCart?.(product)}
          >
            Add to cart
          </button>
        </div>
      </div>
    </article>
  );
}