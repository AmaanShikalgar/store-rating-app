import { useEffect, useState } from "react";
import { api } from "../../api";

function UserStores() {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [message, setMessage] = useState({ type: "", text: "" });

  async function loadStores() {
    try {
      const data = await api(`/api/stores?search=${encodeURIComponent(search)}`);
      setStores(data.stores);
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  useEffect(() => {
    loadStores();
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  async function rateStore(storeId, rating) {
    try {
      await api(`/api/stores/${storeId}/ratings`, { method: "POST", body: { rating } });
      setMessage({ type: "success", text: "Your rating has been saved." });
      loadStores();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  const sortedStores = [...stores].sort((a, b) => {
    let result;
    if (sortBy === "rating") {
      result = Number(a.overall_rating) - Number(b.overall_rating);
    } else {
      result = a[sortBy].localeCompare(b[sortBy]);
    }
    return order === "asc" ? result : -result;
  });

  return (
    <>
      <h2>Stores</h2>

      <div className="filters">
        <input
          placeholder="Search by store name or address"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="name">Sort by name</option>
          <option value="address">Sort by address</option>
          <option value="rating">Sort by rating</option>
        </select>
        <select value={order} onChange={(e) => setOrder(e.target.value)}>
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>

      {message.text && <p className={`alert ${message.type}`}>{message.text}</p>}

      {sortedStores.length === 0 && <p className="muted">No stores found.</p>}

      <div className="store-grid">
        {sortedStores.map((store) => (
          <div className="card store-card" key={store.id}>
            <h3>{store.name}</h3>
            <p className="muted">{store.address}</p>
            <p>
              Overall rating: <strong>{store.overall_rating} / 5</strong>
            </p>
            <p>
              Your rating:{" "}
              <strong>{store.user_rating ? `${store.user_rating} / 5` : "Not rated yet"}</strong>
            </p>
            <div className="stars">
              <span className="muted">{store.user_rating ? "Change rating:" : "Rate:"}</span>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  className={`star ${n <= (store.user_rating || 0) ? "filled" : ""}`}
                  onClick={() => rateStore(store.id, n)}
                  title={`${n} star${n > 1 ? "s" : ""}`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default UserStores;
