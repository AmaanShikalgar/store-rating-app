import { useEffect, useState } from "react";
import { api } from "../../api";
import Field from "../../components/Field";
import SortableTable from "../../components/SortableTable";

const emptyStore = { name: "", email: "", address: "", ownerId: "" };

function AdminStores() {
  const [stores, setStores] = useState([]);
  const [owners, setOwners] = useState([]);
  const [filters, setFilters] = useState({ name: "", email: "", address: "" });
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyStore);
  const [formMessage, setFormMessage] = useState({ type: "", text: "" });

  async function loadStores() {
    try {
      const query = new URLSearchParams(filters).toString();
      const data = await api(`/api/admin/stores?${query}`);
      setStores(data.stores);
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadOwners() {
    try {
      const data = await api("/api/admin/users?role=OWNER");

      const freeOwners = [];
      for (const owner of data.users) {
        const details = await api(`/api/admin/users/${owner.id}`);
        if (!details.user.store_id) {
          freeOwners.push(details.user);
        }
      }
      setOwners(freeOwners);
    } catch {
      setOwners([]);
    }
  }

  useEffect(() => {
    loadStores();
  }, [filters]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    loadOwners();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleAddStore(e) {
    e.preventDefault();
    setFormMessage({ type: "", text: "" });
    try {
      await api("/api/admin/stores", { method: "POST", body: form });
      setFormMessage({ type: "success", text: "Store created successfully." });
      setForm(emptyStore);
      loadStores();
      loadOwners();
    } catch (err) {
      setFormMessage({ type: "error", text: err.message });
    }
  }

  const columns = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "address", label: "Address" },
    { key: "overall_rating", label: "Rating", render: (s) => `${s.overall_rating} / 5` },
  ];

  return (
    <>
      <div className="page-header">
        <h2>Stores</h2>
        <button onClick={() => setShowForm(!showForm)}>{showForm ? "Close" : "Add Store"}</button>
      </div>

      {showForm && (
        <div className="card">
          <h3>Add New Store</h3>
          <form onSubmit={handleAddStore} className="grid-form">
            <Field label="Store Name" name="name" value={form.name} onChange={handleChange} maxLength="100" required />
            <Field label="Store Email" type="email" name="email" value={form.email} onChange={handleChange} required />
            <label className="field">
              Owner
              <select name="ownerId" value={form.ownerId} onChange={handleChange} required>
                <option value="">Select a store owner</option>
                {owners.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name} ({o.email})
                  </option>
                ))}
              </select>
              {owners.length === 0 && (
                <span className="field-error">No free store owners. Each owner can have only one store, so add a new user with the Store Owner role first.</span>
              )}
            </label>
            <div className="full">
              <Field label="Address" textarea name="address" value={form.address} onChange={handleChange} maxLength="400" required />
            </div>
            {formMessage.text && <p className={`alert ${formMessage.type} full`}>{formMessage.text}</p>}
            <button type="submit">Create Store</button>
          </form>
        </div>
      )}

      <div className="filters">
        <input placeholder="Filter by name" value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        <input placeholder="Filter by email" value={filters.email} onChange={(e) => setFilters({ ...filters, email: e.target.value })} />
        <input placeholder="Filter by address" value={filters.address} onChange={(e) => setFilters({ ...filters, address: e.target.value })} />
      </div>

      {error && <p className="alert error">{error}</p>}

      <SortableTable columns={columns} rows={stores} emptyText="No stores found." />
    </>
  );
}

export default AdminStores;
