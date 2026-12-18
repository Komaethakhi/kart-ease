import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Already login aagirundha, vandha idathukku thirumbi anuppu
  if (user) return <Navigate to={from} replace />;

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: "" }));
    setServerError("");
  };

  const validate = () => {
    const e = {};
    if (!EMAIL_REGEX.test(form.email.trim())) e.email = "Enter a valid email";
    if (!form.password) e.password = "Password is required";
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setSubmitting(true);
    try {
      await login({ email: form.email.trim(), password: form.password });
    } catch (err) {
      setServerError(
        err.response?.data?.message || "Could not log in. Check that the server is running."
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="container auth-wrap">
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <h1>Login</h1>

        {serverError && <p className="form-error">{serverError}</p>}

        <label className="field">
          Email
          <input type="email" name="email" value={form.email} onChange={handleChange} autoComplete="email" />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </label>

        <label className="field">
          Password
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="current-password"
          />
          {errors.password && <span className="field-error">{errors.password}</span>}
        </label>

        <button className="btn btn-block" disabled={submitting}>
          {submitting ? "Logging in..." : "Login"}
        </button>

        <p className="muted auth-switch">
          New here? <Link to="/register" state={location.state}>Create an account</Link>
        </p>
      </form>
    </div>
  );
}