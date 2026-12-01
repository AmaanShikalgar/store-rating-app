import { useEffect, useState } from "react";
import { api } from "../../api";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  async function loadStats() {
    try {
      const data = await api("/api/admin/dashboard");
      setStats(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <>
      <h2>Admin Dashboard</h2>
      {error && <p className="alert error">{error}</p>}
      <div className="stats">
        <div className="card stat">
          <span className="muted">Total Users</span>
          <strong>{stats?.total_users ?? "-"}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Total Stores</span>
          <strong>{stats?.total_stores ?? "-"}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Total Ratings</span>
          <strong>{stats?.total_ratings ?? "-"}</strong>
        </div>
      </div>
    </>
  );
}

export default AdminDashboard;
