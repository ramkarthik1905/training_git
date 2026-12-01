import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { storeLoginSession } from "../lib/auth";
import { API_BASE_URL } from "../lib/api";
import "./auth/auth.css";

export default function Login() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  async function onSubmit(formData) {
    setMessage("");
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email, password: formData.password }),
      });

      if (!response.ok) {
        setMessage(await response.text()); // "invalid email or password"
        return;
      }

      const data = await response.json(); // { token, role }
      storeLoginSession(data);
      navigate(data.role === "ADMIN" ? "/admin" : "/products");
    } catch {
      setMessage("Cannot reach server at localhost:3003");
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="auth-eyebrow">Welcome back</p>
        <h2>Login</h2>
        <p className="auth-description">Enter your email and password to sign in.</p>

        <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
          <label className="auth-field">
            Email
            <input className="auth-simple-input" type="email" autoComplete="email" {...register("email", { required: "Email is required" })} />
            <span className="auth-error">{errors.email?.message}</span>
          </label>

          <label className="auth-field">
            Password
            <input className="auth-simple-input" type="password" autoComplete="current-password" {...register("password", { required: "Password is required" })} />
            <span className="auth-error">{errors.password?.message}</span>
          </label>

          {message && <p className="auth-message">{message}</p>}

          <button className="auth-submit" type="submit" disabled={isSubmitting}>Login</button>
        </form>

        <p className="auth-switch">Need an account? <Link to="/register">Register</Link></p>
      </section>
    </main>
  );
}
