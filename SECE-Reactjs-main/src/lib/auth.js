export function storeLoginSession(response) {
  localStorage.setItem("token", response.token);
  localStorage.setItem("role", response.role);
}

export function clearLoginSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
}
