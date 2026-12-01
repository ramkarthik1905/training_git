import { Navigate } from "react-router-dom";

// Only logged-in ADMIN users
export default function AdminRoute({ children }) {
  if (!localStorage.getItem("token")) return <Navigate to="/login" />;
  if (localStorage.getItem("role") !== "ADMIN") return <Navigate to="/products" />;
  return children;
}
