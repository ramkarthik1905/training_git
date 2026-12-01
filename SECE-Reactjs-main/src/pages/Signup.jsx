import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../lib/api";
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
        body: JSON.stringify(formData), // { email, password, role }
      });

      // Backend always answers 200 with plain text, so check the text
      const text = await response.text();
      if (text === "user registered" || text === "admin registered") {
        navigate("/login");
      } else {
        setMessage(text); // "email already exists" etc.
      }
    } catch {
      setMessage("Cannot reach server at localhost:3003");
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="auth-eyebrow">Create an account</p>
        <h2>Register</h2>
        <p className="auth-description">Enter your details to get started.</p>

        <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
          <label className="auth-field">
            Email
            <input className="auth-simple-input" type="email" {...register("email", { required: "Email is required" })} />
            <span className="auth-error">{errors.email?.message}</span>
          </label>

          <label className="auth-field">
            Password
            <input className="auth-simple-input" type="password" {...register("password", { required: "Password is required" })} />
            <span className="auth-error">{errors.password?.message}</span>
          </label>

          <label className="auth-field">
            Role
            <select className="auth-simple-input" defaultValue="" {...register("role", { required: "Please select a role" })}>
              <option value="" disabled>Select a role</option>
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
            </select>
            <span className="auth-error">{errors.role?.message}</span>
          </label>

          {message && <p className="auth-message">{message}</p>}

          <button className="auth-submit" type="submit" disabled={isSubmitting}>Register</button>
        </form>

        <p className="auth-switch">Already registered? <Link to="/login">Login</Link></p>
      </section>
    </main>
  );
}
