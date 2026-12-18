import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const PHONE_REGEX = /^[0-9+\-\s]{10,15}$/;

const initial = { name: "", email: "", password: "", confirmPassword: "", phone: "" };

export default function Register() {
  const { user, register } = useAuth();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: "" }));
    setServerError("");
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Full name is required";
    if (!EMAIL_REGEX.test(form.email.trim())) e.email = "Enter a valid email";
    if (form.password.length < 6) e.password = "Password must be at least 6 characters";
    if (form.confirmPassword !== form.password) e.confirmPassword = "Passwords do not match";
    if (!PHONE_REGEX.test(form.phone.trim())) e.phone = "Enter a valid phone number (10 to 15 digits)";
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim(),
      });
    } catch (err) {
      setServerError(
        err.response?.data?.message || "Could not register. Check that the server is running."
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="container auth-wrap">
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <h1>Create account</h1>

        {serverError && <p className="form-error">{serverError}</p>}

        <label className="field">
          Full name
          <input name="name" value={form.name} onChange={handleChange} autoComplete="name" />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </label>

        <label className="field">
          Email
          <input type="email" name="email" value={form.email} onChange={handleChange} autoComplete="email" />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </label>

        <label className="field">
          Phone
          <input type="tel" name="phone" value={form.phone} onChange={handleChange} autoComplete="tel" />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </label>

        <label className="field">
          Password
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
          />
          {errors.password && <span className="field-error">{errors.password}</span>}
        </label>

        <label className="field">
          Confirm password
          <input
            type="password"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            autoComplete="new-password"
          />
          {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
        </label>

        <button className="btn btn-block" disabled={submitting}>
          {submitting ? "Creating account..." : "Register"}
        </button>

        <p className="muted auth-switch">
          Already have an account? <Link to="/login" state={location.state}>Login</Link>
        </p>
      </form>
    </div>
  );
}