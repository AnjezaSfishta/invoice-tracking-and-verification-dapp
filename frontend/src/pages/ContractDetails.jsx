import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getContract, updateStatus, nextStatuses } from "../api.js";

const actionLabels = {
  SENT: "Send to counterparty",
  SIGNED: "Sign contract",
  COMPLETED: "Mark as completed",
  CANCELLED: "Cancel contract",
};

export default function ContractDetails() {
  const { id } = useParams();
  const [contract, setContract] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getContract(id)
      .then(setContract)
      .catch((err) => setError(err.message));
  }, [id]);

  async function handleStatus(status) {
    setError("");
    try {
      setContract(await updateStatus(id, status));
    } catch (err) {
      setError(err.message);
    }
  }

  if (error && !contract) return <p className="error">{error}</p>;
  if (!contract) return <p className="muted">Loading contract…</p>;

  return (
    <div className="card details">
      <p>
        <Link to="/">Back to contracts</Link>
      </p>
      <h1>{contract.title}</h1>
      <dl>
        <dt>Status</dt>
        <dd>
          <span className={`badge ${contract.status}`}>{contract.status}</span>
        </dd>
        <dt>Amount</dt>
        <dd>{contract.amount}</dd>
        <dt>Description</dt>
        <dd>{contract.description || "No description"}</dd>
        <dt>Created</dt>
        <dd>{new Date(contract.createdAt).toLocaleString()}</dd>
        <dt>Last updated</dt>
        <dd>{new Date(contract.updatedAt).toLocaleString()}</dd>
      </dl>

      {error && <p className="error">{error}</p>}

      <div className="actions">
        {nextStatuses[contract.status].map((status) => (
          <button
            key={status}
            className={status === "CANCELLED" ? "danger" : ""}
            onClick={() => handleStatus(status)}
          >
            {actionLabels[status]}
          </button>
        ))}
      </div>
    </div>
  );
}
