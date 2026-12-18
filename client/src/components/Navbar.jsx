import { Link, NavLink } from "react-router-dom";
import useCart from "../hooks/useCart";
import useAuth from "../hooks/useAuth";

export default function Navbar() {
  const { totals } = useCart();
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="brand">Kart-Ease</Link>
        <nav className="nav-links">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/products">Products</NavLink>
          <NavLink to="/cart">
            Cart
            {totals.itemCount > 0 && <span className="cart-badge">{totals.itemCount}</span>}
          </NavLink>

          {user ? (
            <>
              <NavLink to="/orders">My Orders</NavLink>
              <NavLink to="/profile">Hi, {user.name.split(" ")[0]}</NavLink>
              <button className="nav-btn" onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}