import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getContracts } from "../api.js";

export default function ContractsList() {
  const [contracts, setContracts] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getContracts()
      .then(setContracts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const visible =
    filter === "ALL" ? contracts : contracts.filter((c) => c.status === filter);

  if (loading) return <p className="muted">Loading contracts…</p>;
  if (error) return <p className="error">Could not load contracts: {error}</p>;

  return (
    <>
      <h1>Contracts</h1>
      <label>
        Status{" "}
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="ALL">All</option>
          <option value="DRAFT">Draft</option>
          <option value="SENT">Sent</option>
          <option value="SIGNED">Signed</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </label>

      {visible.length === 0 ? (
        <p className="muted">No contracts found for this filter.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Status</th>
              <th>Amount</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {visible.map((c) => (
              <tr key={c.id}>
                <td>{c.title}</td>
                <td>
                  <span className={`badge ${c.status}`}>{c.status}</span>
                </td>
                <td>{c.amount}</td>
                <td>
                  <Link to={`/contracts/${c.id}`}>View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
