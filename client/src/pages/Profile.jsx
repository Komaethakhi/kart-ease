import { useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";

const PHONE_REGEX = /^[0-9+\-\s]{10,15}$/;
const POSTAL_REGEX = /^\d{6}$/;

const toForm = (u) => ({
  name: u.name || "",
  phone: u.phone || "",
  street: u.address?.street || "",
  city: u.address?.city || "",
  state: u.address?.state || "",
  postalCode: u.address?.postalCode || "",
});

export default function Profile() {
  const { user, saveProfile, logout } = useAuth();
  const [form, setForm] = useState(() => toForm(user));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: "" }));
    setServerError("");
    setNotice("");
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!PHONE_REGEX.test(form.phone.trim())) e.phone = "Enter a valid phone number (10 to 15 digits)";
    if (form.postalCode.trim() && !POSTAL_REGEX.test(form.postalCode.trim())) {
      e.postalCode = "Postal code must be 6 digits";
    }
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    setServerError("");
    setNotice("");

    try {
      const updated = await saveProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: {
          street: form.street.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          postalCode: form.postalCode.trim(),
        },
      });
      setForm(toForm(updated));
      setNotice("Profile updated");
    } catch (err) {
      setServerError(err.response?.data?.message || "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container">
      <h1>My profile</h1>

      <form className="auth-card profile-form" onSubmit={handleSubmit} noValidate>
        {notice && <p className="notice">{notice}</p>}
        {serverError && <p className="form-error">{serverError}</p>}

        <label className="field">
          Full name
          <input name="name" value={form.name} onChange={handleChange} autoComplete="name" />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </label>

        <label className="field">
          Email (cannot be changed)
          <input value={user.email} disabled />
        </label>

        <label className="field">
          Phone
          <input type="tel" name="phone" value={form.phone} onChange={handleChange} autoComplete="tel" />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </label>

        <h2>Default address</h2>
        <p className="muted">Checkout-la idhu automatic-aa fill aagum.</p>

        <label className="field">
          Street address
          <input name="street" value={form.street} onChange={handleChange} autoComplete="street-address" />
        </label>

        <div className="form-grid">
          <label className="field">
            City
            <input name="city" value={form.city} onChange={handleChange} autoComplete="address-level2" />
          </label>

          <label className="field">
            State
            <input name="state" value={form.state} onChange={handleChange} autoComplete="address-level1" />
          </label>

          <label className="field">
            Postal code
            <input name="postalCode" value={form.postalCode} onChange={handleChange} autoComplete="postal-code" />
            {errors.postalCode && <span className="field-error">{errors.postalCode}</span>}
          </label>
        </div>

        <p className="muted">Role: {user.role}</p>

        <div className="details-actions">
          <button className="btn" disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </button>
          <Link to="/orders" className="btn btn-outline">My orders</Link>
          <button type="button" className="btn btn-outline" onClick={logout}>Logout</button>
        </div>
      </form>
    </div>
  );
}