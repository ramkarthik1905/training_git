import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { clearLoginSession } from "../lib/auth";
import { API_BASE_URL } from "../lib/api";

export default function AdminRoute({ children }) {
  const [access, setAccess] = useState(() =>
    localStorage.getItem("token") ? "checking" : "unauthenticated"
  );
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const controller = new AbortController();
    async function verifyAccess() {
      try {
        const response = await fetch(`${API_BASE_URL}/admin/access`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (response.status === 401) {
          clearLoginSession();
          setAccess("unauthenticated");
        } else if (response.status === 403) {
          setAccess("forbidden");
        } else if (response.ok) {
          setAccess("allowed");
        } else {
          setAccess("error");
        }
      } catch (error) {
        if (error.name !== "AbortError") setAccess("error");
      }
    }

    verifyAccess();
    return () => controller.abort();
  }, [retry]);

  if (access === "unauthenticated") return <Navigate to="/login" replace />;
  if (access === "forbidden") return <Navigate to="/products" replace />;
  if (access === "checking") return <div role="status">Verifying administrator access...</div>;
  if (access === "error") {
    return (
      <div role="alert">
        Could not verify administrator access. Check the server connection and try again.
        <button type="button" onClick={() => setRetry((value) => value + 1)}>Retry</button>
      </div>
    );
  }

  return children;
}
