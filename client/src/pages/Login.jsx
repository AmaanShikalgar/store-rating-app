import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { api } from "../api";
import Field from "../components/Field";

function Login({ onLogin }) {
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api("/api/auth/login", { method: "POST", body: form });
      onLogin(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h1>Store Ratings</h1>
        <p className="muted">Log in to your account</p>

        {location.state?.registered && (
          <p className="alert success">Registration successful. Please log in.</p>
        )}

        <form onSubmit={handleSubmit}>
          <Field label="Email" type="email" name="email" value={form.email} onChange={handleChange} required />
          <Field label="Password" type="password" name="password" value={form.password} onChange={handleChange} required />

          {error && <p className="alert error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="switch">
          Don't have an account? <Link to="/register">Sign up</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
