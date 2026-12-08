async function post(url, file) {
  const body = new FormData();
  body.append("file", file);

  const res = await fetch(url, { method: "POST", body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Upload failed (${res.status})`);
  }
  return data;
}

// Ruan PDF-në në server -> { url, hash, ... }
export const uploadPdf = (file) => post("/api/upload", file);

// Vetëm llogarit hash-in, pa ruajtur PDF-në -> { hash, ... }
export const hashPdf = (file) => post("/api/upload/hash", file);
