import { Link, useLocation, useNavigate } from "react-router-dom";
import "./header.css";
import { clearLoginSession, getAuthSession } from "../lib/auth";

function Header() {
  const navigate = useNavigate();
  useLocation();
  const { isAuthenticated, isAdmin, role, email } = getAuthSession();

  function logout() {
    clearLoginSession();
    localStorage.removeItem("key");
    navigate("/login");
  }

  return (
    <header className="app-header">
      <Link to="/" className="app-logo">Shop Cart</Link>
      <nav className="app-nav">
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
        <Link to="/pricing">Pricing</Link>
        {isAuthenticated && (
          <>
            <Link to="/products">Products</Link>
            <Link to="/chat">ML Chatbot</Link>
            <Link to="/important">Important</Link>
            {isAdmin && <Link to="/admin" className="app-nav-admin">Admin Panel</Link>}
          </>
        )}
      </nav>
      <div className="app-auth-actions">
        {isAuthenticated ? (
          <>
            <span className={`role-badge ${isAdmin ? "admin" : "user"}`}>
              {role}{email ? ` · ${email}` : ""}
            </span>
            <button type="button" className="logout-btn" onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="auth-nav-link">Login</Link>
            <Link to="/register" className="auth-nav-link primary">Register</Link>
          </>
        )}
      </div>
    </header>
  );
}

export default Header;
