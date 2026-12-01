import { Link, useNavigate } from "react-router-dom";
import "./header.css";
import { clearLoginSession } from "../lib/auth";
function Header() {
  const navigate = useNavigate();

  function logout() {
    clearLoginSession();
    localStorage.removeItem("key"); // old fake login, no longer used
    navigate("/login");
  }
  return (
    <header>
      <h1>LOGO</h1>
      <nav>
        <Link to="/important">Important</Link>
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
        <Link to="/pricing">Pricing</Link>
        <Link to="/products" >Products</Link>
        <Link to="/register">Register</Link>
        <Link to="/login">Login</Link>
        <Link to="/admin">Admin</Link>
      </nav>
      <button onClick={logout}>Logout</button>
    </header>
  );
}
export default Header;

