import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL, parseErrorResponse } from "../lib/api";
import "./auth/auth.css";

export default function Signup() {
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
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        }),
      });

      if (response.ok) {
        navigate("/login", { state: { message: "Registration successful. Please log in." } });
      } else {
        setMessage(await parseErrorResponse(response, "Registration failed."));
      }
    } catch {
      setMessage("Cannot reach server at localhost:3003. Make sure the Spring Boot backend is running.");
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="auth-eyebrow">Create a user account</p>
        <h2>Register</h2>
        <p className="auth-description">
          Create a customer (User) account to browse products and use the ML chatbot. Admins can sign in on the Login page.
        </p>

        <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <label className="auth-field">
            Email
            <input
              className="auth-simple-input"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...register("email", {
                required: "Email is required",
                validate: (value) =>
                  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) || "Enter a valid email address",
              })}
            />
            <span className="auth-error">{errors.email?.message}</span>
          </label>

          <label className="auth-field">
            Password
            <input
              className="auth-simple-input"
              type="password"
              autoComplete="new-password"
              {...register("password", {
                required: "Password is required",
                validate: (value) =>
                  value.trim().length >= 8 || "Password must be at least 8 non-space characters",
              })}
            />
            <span className="auth-error">{errors.password?.message}</span>
          </label>

          <label className="auth-field">
            Confirm Password
            <input
              className="auth-simple-input"
              type="password"
              autoComplete="new-password"
              {...register("confirmPassword", {
                required: "Please confirm your password",
                validate: (value, formValues) =>
                  value === formValues.password || "Passwords do not match",
              })}
            />
            <span className="auth-error">{errors.confirmPassword?.message}</span>
          </label>

          {message && <p className="auth-message" role="alert">{message}</p>}

          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Registering..." : "Register"}
          </button>
        </form>

        <p className="auth-switch">Already registered? <Link to="/login">Login</Link></p>
      </section>
    </main>
  );
}
