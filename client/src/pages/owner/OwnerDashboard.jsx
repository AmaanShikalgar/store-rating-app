import { useEffect, useState } from "react";
import { api } from "../../api";
import SortableTable from "../../components/SortableTable";

function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      const result = await api("/api/owner/dashboard");
      setData(result);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  if (error) return <p className="alert error">{error}</p>;
  if (!data) return <p className="muted">Loading...</p>;
  if (!data.store) return <p className="muted">No store is assigned to you yet.</p>;

  const columns = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "rating", label: "Rating", render: (r) => `${r.rating} / 5` },
    {
      key: "updated_at",
      label: "Date",
      render: (r) => new Date(r.updated_at).toLocaleDateString(),
    },
  ];

  return (
    <>
      <h2>{data.store.name}</h2>
      <p className="muted">{data.store.address}</p>

      <div className="stats">
        <div className="card stat">
          <span className="muted">Average Rating</span>
          <strong>{data.store.average_rating} / 5</strong>
        </div>
        <div className="card stat">
          <span className="muted">Total Ratings</span>
          <strong>{data.ratings.length}</strong>
        </div>
      </div>

      <h3>Users who rated your store</h3>
      <SortableTable columns={columns} rows={data.ratings} emptyText="No ratings yet." />
    </>
  );
}

export default OwnerDashboard;
