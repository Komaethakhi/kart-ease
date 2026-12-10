import { Link, NavLink } from "react-router-dom";
import useCart from "../hooks/useCart";

export default function Navbar() {
  const { totals } = useCart();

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
          <NavLink to="/login">Login</NavLink>
        </nav>
      </div>
    </header>
  );
}