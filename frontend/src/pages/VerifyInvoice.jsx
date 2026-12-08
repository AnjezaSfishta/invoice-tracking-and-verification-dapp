import { useState } from "react";
import { useWallet } from "../context/WalletContext.jsx";
import { hashPdf, uploadPdf } from "../services/files.js";
import {
  registerInvoice,
  verifyInvoice,
  errorMessage,
} from "../services/registry.js";

export default function VerifyInvoice() {
  const { account, supported } = useWallet();
  const [file, setFile] = useState(null);
  const [hash, setHash] = useState("");
  const [result, setResult] = useState(null);
  const [fileUrl, setFileUrl] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const ready = Boolean(account && supported);

  function handleFileChange(e) {
    setFile(e.target.files[0] ?? null);
    setHash("");
    setResult(null);
    setFileUrl("");
    setMessage("");
    setError("");
  }

  async function run(task) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await task();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const handleVerify = () =>
    run(async () => {
      const { hash: fileHash } = await hashPdf(file);
      setHash(fileHash);
      setResult(await verifyInvoice(fileHash));
    });

  const handleRegister = () =>
    run(async () => {
      const uploaded = await uploadPdf(file);
      setHash(uploaded.hash);
      setFileUrl(uploaded.url);
      const txHash = await registerInvoice(uploaded.hash);
      setResult(await verifyInvoice(uploaded.hash));
      setMessage(`Invoice registered on the blockchain. Transaction: ${txHash}`);
    });

  return (
    <div className="card details">
      <h1>Verify invoice</h1>
      <p className="muted">
        Choose a PDF invoice. Verifying checks whether the same file was
        registered on the blockchain. Registering stores its fingerprint
        (SHA-256 hash) on-chain and saves the PDF online.
      </p>

      {!ready && (
        <p className="error">
          Connect MetaMask on a supported network to verify or register invoices.
        </p>
      )}

      <p>
        <input type="file" accept="application/pdf" onChange={handleFileChange} />
      </p>

      <div className="actions">
        <button onClick={handleVerify} disabled={!file || !ready || busy}>
          Verify invoice
        </button>
        <button
          className="secondary"
          onClick={handleRegister}
          disabled={!file || !ready || busy}
        >
          Register on blockchain
        </button>
      </div>

      {busy && <p className="muted">Working… confirm in MetaMask if asked.</p>}
      {error && <p className="error">{error}</p>}
      {message && <p>{message}</p>}

      {result && (
        <dl style={{ marginTop: 20 }}>
          <dt>Result</dt>
          <dd>
            {result.registered
              ? "Verified: this exact file is registered."
              : "Not found: this file is not registered."}
          </dd>
          <dt>File hash</dt>
          <dd style={{ wordBreak: "break-all" }}>{hash}</dd>
          {result.registered && (
            <>
              <dt>Registered by</dt>
              <dd style={{ wordBreak: "break-all" }}>{result.issuer}</dd>
              <dt>Registered at</dt>
              <dd>{new Date(result.timestamp * 1000).toLocaleString()}</dd>
            </>
          )}
          {fileUrl && (
            <>
              <dt>PDF online</dt>
              <dd>
                <a href={fileUrl} target="_blank" rel="noreferrer">
                  Open PDF
                </a>
              </dd>
            </>
          )}
        </dl>
      )}
    </div>
  );
}
