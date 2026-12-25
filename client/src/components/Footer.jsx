import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <p className="footer-brand">Kart-Ease</p>
          <p className="footer-text">
            A MERN stack e-commerce project. Browse products, order online and track your deliveries.
          </p>
        </div>

        <div>
          <p className="footer-title">Shop</p>
          <Link to="/products">All products</Link>
          <Link to="/cart">Cart</Link>
          <Link to="/orders">My orders</Link>
        </div>

        <div>
          <p className="footer-title">Account</p>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
          <Link to="/profile">Profile</Link>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} Kart-Ease. All rights reserved.
      </div>
    </footer>
  );
}