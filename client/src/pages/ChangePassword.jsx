import { useState } from "react";
import { api } from "../api";
import { validatePassword } from "../validation";
import Field from "../components/Field";

function ChangePassword() {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "" });
  const [message, setMessage] = useState({ type: "", text: "" });

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const passwordError = validatePassword(form.newPassword);
    if (passwordError) {
      setMessage({ type: "error", text: passwordError });
      return;
    }

    try {
      const data = await api("/api/auth/password", { method: "PUT", body: form });
      setMessage({ type: "success", text: data.message });
      setForm({ currentPassword: "", newPassword: "" });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  return (
    <div className="card narrow">
      <h2>Change Password</h2>
      <form onSubmit={handleSubmit}>
        <Field label="Current Password" type="password" name="currentPassword" value={form.currentPassword} onChange={handleChange} required />
        <Field label="New Password" type="password" name="newPassword" value={form.newPassword} onChange={handleChange} placeholder="8-16 chars, 1 uppercase, 1 special" required />

        {message.text && <p className={`alert ${message.type}`}>{message.text}</p>}

        <button type="submit">Update Password</button>
      </form>
    </div>
  );
}

export default ChangePassword;
