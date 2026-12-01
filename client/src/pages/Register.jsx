import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { validateUser } from "../validation";
import Field from "../components/Field";

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", address: "", password: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const validationErrors = validateUser(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);
    try {
      await api("/api/auth/register", { method: "POST", body: form });
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h1>Create account</h1>
        <p className="muted">Sign up to rate stores</p>

        <form onSubmit={handleSubmit} noValidate>
          <Field label="Full Name" name="name" value={form.name} onChange={handleChange} error={errors.name} placeholder="20 to 60 characters" />
          <Field label="Email" type="email" name="email" value={form.email} onChange={handleChange} error={errors.email} />
          <Field label="Address" textarea name="address" value={form.address} onChange={handleChange} error={errors.address} />
          <Field label="Password" type="password" name="password" value={form.password} onChange={handleChange} error={errors.password} placeholder="8-16 chars, 1 uppercase, 1 special" />

          {error && <p className="alert error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Signing up..." : "Sign up"}
          </button>
        </form>

        <p className="switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
