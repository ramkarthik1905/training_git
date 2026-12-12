import { Navigate } from "react-router-dom";
import { getAuthSession } from "../lib/auth";

// Any logged-in user (USER or ADMIN)
export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = getAuthSession();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}
