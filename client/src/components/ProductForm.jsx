import { useState } from "react";
import { Link } from "react-router-dom";

const toForm = (p) => ({
  name: p?.name ?? "",
  description: p?.description ?? "",
  price: p?.price ?? "",
  discountPrice: p?.discountPrice ?? "",
  category: p?.category?._id ?? p?.category ?? "",
  brand: p?.brand ?? "",
  image: p?.image ?? "",
  stock: p?.stock ?? "",
  rating: p?.rating ?? 0,
  isActive: p?.isActive ?? true,
});

const isBlank = (v) => v === "" || v === null || v === undefined;

export default function ProductForm({
  product,
  categories,
  onSubmit,
  submitting,
  serverError,
  submitLabel,
}) {
  const [form, setForm] = useState(() => toForm(product));
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    setErrors((er) => ({ ...er, [name]: "" }));
  };

  const validate = () => {
    const e = {};
    const price = Number(form.price);

    if (!form.name.trim()) e.name = "Product name is required";
    if (!form.description.trim()) e.description = "Description is required";

    if (isBlank(form.price) || Number.isNaN(price) || price < 0) {
      e.price = "Enter a valid price (0 or more)";
    }

    if (!isBlank(form.discountPrice)) {
      const d = Number(form.discountPrice);
      if (Number.isNaN(d) || d < 0) e.discountPrice = "Enter a valid discount price";
      else if (!e.price && d >= price) e.discountPrice = "Discount price must be less than price";
    }

    if (!form.category) e.category = "Select a category";

    if (isBlank(form.stock) || !Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) {
      e.stock = "Stock must be a whole number (0 or more)";
    }

    const rating = Number(form.rating);
    if (isBlank(form.rating) || Number.isNaN(rating) || rating < 0 || rating > 5) {
      e.rating = "Rating must be between 0 and 5";
    }

    if (form.image.trim()) {
      try {
        const url = new URL(form.image.trim());
        if (!["http:", "https:"].includes(url.protocol)) throw new Error("bad protocol");
      } catch {
        e.image = "Enter a valid http(s) image URL";
      }
    }

    return e;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    const name = form.name.trim();
    onSubmit({
      name,
      description: form.description.trim(),
      price: Number(form.price),
      // Blank-na null anuppurom, edit-la discount remove aaga
      discountPrice: isBlank(form.discountPrice) ? null : Number(form.discountPrice),
      category: form.category,
      brand: form.brand.trim(),
      image:
        form.image.trim() ||
        `https://placehold.co/600x600/e2e8f0/334155?text=${encodeURIComponent(name)}`,
      stock: Number(form.stock),
      rating: Number(form.rating),
      isActive: form.isActive,
    });
  };

  return (
    <form className="auth-card product-form" onSubmit={handleSubmit} noValidate>
      {serverError && <p className="form-error">{serverError}</p>}

      <label className="field">
        Product name
        <input name="name" value={form.name} onChange={handleChange} />
        {errors.name && <span className="field-error">{errors.name}</span>}
      </label>

      <label className="field">
        Description
        <textarea name="description" rows="4" value={form.description} onChange={handleChange} />
        {errors.description && <span className="field-error">{errors.description}</span>}
      </label>

      <div className="form-grid">
        <label className="field">
          Price (₹)
          <input type="number" min="0" step="any" name="price" value={form.price} onChange={handleChange} />
          {errors.price && <span className="field-error">{errors.price}</span>}
        </label>

        <label className="field">
          Discount price (₹, optional)
          <input
            type="number"
            min="0"
            step="any"
            name="discountPrice"
            value={form.discountPrice}
            onChange={handleChange}
          />
          {errors.discountPrice && <span className="field-error">{errors.discountPrice}</span>}
        </label>

        <label className="field">
          Category
          <select name="category" value={form.category} onChange={handleChange}>
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
                {c.isActive ? "" : " (inactive)"}
              </option>
            ))}
          </select>
          {errors.category && <span className="field-error">{errors.category}</span>}
        </label>

        <label className="field">
          Brand
          <input name="brand" value={form.brand} onChange={handleChange} />
        </label>

        <label className="field">
          Stock quantity
          <input type="number" min="0" step="1" name="stock" value={form.stock} onChange={handleChange} />
          {errors.stock && <span className="field-error">{errors.stock}</span>}
        </label>

        <label className="field">
          Rating (0 to 5)
          <input type="number" min="0" max="5" step="0.1" name="rating" value={form.rating} onChange={handleChange} />
          {errors.rating && <span className="field-error">{errors.rating}</span>}
        </label>
      </div>

      <label className="field">
        Image URL (optional)
        <input name="image" placeholder="https://..." value={form.image} onChange={handleChange} />
        {errors.image && <span className="field-error">{errors.image}</span>}
      </label>

      <label className="radio">
        <input type="checkbox" name="isActive" checked={form.isActive} onChange={handleChange} />
        Active (visible in the store)
      </label>

      <div className="details-actions">
        <button className="btn" disabled={submitting}>
          {submitting ? "Saving..." : submitLabel}
        </button>
        <Link to="/admin/products" className="btn btn-outline">Cancel</Link>
      </div>
    </form>
  );
}