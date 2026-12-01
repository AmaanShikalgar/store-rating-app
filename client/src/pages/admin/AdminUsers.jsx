import { useEffect, useState } from "react";
import { api } from "../../api";
import { validateUser } from "../../validation";
import Field from "../../components/Field";
import SortableTable from "../../components/SortableTable";

const emptyUser = { name: "", email: "", address: "", password: "", role: "USER" };

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ name: "", email: "", address: "", role: "" });
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyUser);
  const [formErrors, setFormErrors] = useState({});
  const [formMessage, setFormMessage] = useState({ type: "", text: "" });

  async function loadUsers() {
    try {
      const query = new URLSearchParams(filters).toString();
      const data = await api(`/api/admin/users?${query}`);
      setUsers(data.users);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadUsers();
  }, [filters]); // eslint-disable-line react-hooks/exhaustive-deps

  function handleFilterChange(e) {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  }

  async function showDetails(user) {
    try {
      const data = await api(`/api/admin/users/${user.id}`);
      setSelected(data.user);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddUser(e) {
    e.preventDefault();
    setFormMessage({ type: "", text: "" });

    const errors = validateUser(form);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      await api("/api/admin/users", { method: "POST", body: form });
      setFormMessage({ type: "success", text: "User created successfully." });
      setForm(emptyUser);
      loadUsers();
    } catch (err) {
      setFormMessage({ type: "error", text: err.message });
    }
  }

  const columns = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "address", label: "Address" },
    { key: "role", label: "Role" },
  ];

  return (
    <>
      <div className="page-header">
        <h2>Users</h2>
        <button onClick={() => setShowForm(!showForm)}>{showForm ? "Close" : "Add User"}</button>
      </div>

      {showForm && (
        <div className="card">
          <h3>Add New User</h3>
          <form onSubmit={handleAddUser} noValidate className="grid-form">
            <Field label="Name" name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={formErrors.name} />
            <Field label="Email" type="email" name="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={formErrors.email} />
            <Field label="Password" type="password" name="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={formErrors.password} />
            <label className="field">
              Role
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="USER">Normal User</option>
                <option value="ADMIN">Admin</option>
                <option value="OWNER">Store Owner</option>
              </select>
            </label>
            <div className="full">
              <Field label="Address" textarea name="address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} error={formErrors.address} />
            </div>
            {formMessage.text && <p className={`alert ${formMessage.type} full`}>{formMessage.text}</p>}
            <button type="submit">Create User</button>
          </form>
        </div>
      )}

      <div className="filters">
        <input name="name" placeholder="Filter by name" value={filters.name} onChange={handleFilterChange} />
        <input name="email" placeholder="Filter by email" value={filters.email} onChange={handleFilterChange} />
        <input name="address" placeholder="Filter by address" value={filters.address} onChange={handleFilterChange} />
        <select name="role" value={filters.role} onChange={handleFilterChange}>
          <option value="">All roles</option>
          <option value="USER">Normal User</option>
          <option value="ADMIN">Admin</option>
          <option value="OWNER">Store Owner</option>
        </select>
      </div>

      {error && <p className="alert error">{error}</p>}

      <SortableTable columns={columns} rows={users} onRowClick={showDetails} emptyText="No users found." />
      <p className="muted hint">Click a row to see user details.</p>

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="card modal" onClick={(e) => e.stopPropagation()}>
            <h3>User Details</h3>
            <dl>
              <dt>Name</dt><dd>{selected.name}</dd>
              <dt>Email</dt><dd>{selected.email}</dd>
              <dt>Address</dt><dd>{selected.address}</dd>
              <dt>Role</dt><dd>{selected.role}</dd>
              {selected.role === "OWNER" && (
                <>
                  <dt>Store</dt><dd>{selected.store_name || "No store assigned"}</dd>
                  <dt>Rating</dt><dd>{selected.store_rating} / 5</dd>
                </>
              )}
            </dl>
            <button onClick={() => setSelected(null)}>Close</button>
          </div>
        </div>
      )}
    </>
  );
}

export default AdminUsers;
