import { Navigate } from "react-router-dom";

// Any logged-in user (USER or ADMIN)
export default function ProtectedRoute({ children }) {
  return localStorage.getItem("token") ? children : <Navigate to="/login" />;
}
