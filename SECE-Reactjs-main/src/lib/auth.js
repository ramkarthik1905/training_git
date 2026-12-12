export function storeLoginSession(response, email = "") {
  localStorage.setItem("token", response.token);
  localStorage.setItem("role", response.role);
  if (email) localStorage.setItem("email", email.trim().toLowerCase());
}

export function clearLoginSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("email");
}

function isTokenExpired(token) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (!payload.exp) return false;
    return Date.now() >= payload.exp * 1000;
  } catch {
    return false;
  }
}

export function getAuthSession() {
  const token = localStorage.getItem("token");
  if (!token || isTokenExpired(token)) {
    if (token) clearLoginSession();
    return {
      token: null,
      role: null,
      email: null,
      isAuthenticated: false,
      isAdmin: false,
    };
  }

  const role = localStorage.getItem("role") || "USER";
  const email = localStorage.getItem("email") || "";
  return {
    token,
    role,
    email,
    isAuthenticated: true,
    isAdmin: role === "ADMIN",
  };
}
