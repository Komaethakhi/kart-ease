import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="container">
      <h1>Welcome to Kart-Ease</h1>
      <p>Hero section, featured categories and featured products later add pannuvom.</p>
      <Link to="/products" className="btn">Shop now</Link>
    </div>
  );
}