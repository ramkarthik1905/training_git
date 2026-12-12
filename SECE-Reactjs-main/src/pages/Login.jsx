import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { storeLoginSession } from "../lib/auth";
import { API_BASE_URL, parseErrorResponse } from "../lib/api";
import "./auth/auth.css";

export default function Login() {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm();
  const location = useLocation();
  const [loginMode, setLoginMode] = useState("USER");
  const [message, setMessage] = useState(location.state?.message || "");
  const navigate = useNavigate();

  function selectMode(mode) {
    setLoginMode(mode);
    setMessage("");
  }

  function fillDemoCredentials(mode) {
    setLoginMode(mode);
    setMessage("");
    if (mode === "ADMIN") {
      setValue("email", "admin@sece.com", { shouldValidate: true });
      setValue("password", "admin12345678", { shouldValidate: true });
    } else {
      setValue("email", "user@sece.com", { shouldValidate: true });
      setValue("password", "user12345678", { shouldValidate: true });
    }
  }

  async function onSubmit(formData) {
    setMessage("");
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email, password: formData.password }),
      });

      if (!response.ok) {
        setMessage(await parseErrorResponse(response, "Login failed."));
        return;
      }

      const data = await response.json(); // { token, role }
      if (loginMode === "ADMIN" && data.role !== "ADMIN") {
        setMessage("This account does not have Admin privileges. Switch to User Login or sign in with an Admin account.");
        return;
      }

      storeLoginSession(data, formData.email);
      navigate(loginMode === "ADMIN" || data.role === "ADMIN" ? "/admin" : "/products");
    } catch {
      setMessage("Cannot reach server at localhost:3003");
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="auth-eyebrow">Welcome back</p>
        <h2>{loginMode === "ADMIN" ? "Admin Login" : "User Login"}</h2>
        <p className="auth-description">
          {loginMode === "ADMIN"
            ? "Sign in as an administrator to add, update, or delete products."
            : "Sign in as a customer to browse products and use the ML chatbot."}
        </p>

        <div className="auth-role-tabs" role="tablist" aria-label="Select login role">
          <button
            type="button"
            role="tab"
            aria-selected={loginMode === "USER"}
            className={`auth-role-tab ${loginMode === "USER" ? "active" : ""}`}
            onClick={() => selectMode("USER")}
          >
            User Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={loginMode === "ADMIN"}
            className={`auth-role-tab ${loginMode === "ADMIN" ? "active" : ""}`}
            onClick={() => selectMode("ADMIN")}
          >
            Admin Login
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <label className="auth-field">
            Email
            <input
              className="auth-simple-input"
              type="email"
              autoComplete="email"
              placeholder={loginMode === "ADMIN" ? "admin@sece.com" : "user@sece.com"}
              {...register("email", { required: "Email is required" })}
            />
            <span className="auth-error">{errors.email?.message}</span>
          </label>

          <label className="auth-field">
            Password
            <input
              className="auth-simple-input"
              type="password"
              autoComplete="current-password"
              {...register("password", { required: "Password is required" })}
            />
            <span className="auth-error">{errors.password?.message}</span>
          </label>

          {message && <p className="auth-message" role="alert">{message}</p>}

          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : loginMode === "ADMIN" ? "Login as Admin" : "Login as User"}
          </button>
        </form>

        <div className="auth-demo-box">
          <span>Demo {loginMode === "ADMIN" ? "Admin" : "User"}:</span>
          <button
            type="button"
            className="auth-demo-btn"
            onClick={() => fillDemoCredentials(loginMode)}
          >
            Fill {loginMode === "ADMIN" ? "admin@sece.com" : "user@sece.com"}
          </button>
        </div>

        <p className="auth-switch">Need a user account? <Link to="/register">Register</Link></p>
      </section>
    </main>
  );
}
