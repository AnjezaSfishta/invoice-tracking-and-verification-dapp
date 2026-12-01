// Kalimet e lejuara të statusit (njëjtë me backend-in dhe smart contract-in)
export const nextStatuses = {
  DRAFT: ["SENT", "CANCELLED"],
  SENT: ["SIGNED", "CANCELLED"],
  SIGNED: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

async function request(url, options) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.status === 204 ? null : res.json();
}

export const getContracts = () => request("/api/contracts");
export const getContract = (id) => request(`/api/contracts/${id}`);
export const updateStatus = (id, status) =>
  request(`/api/contracts/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
