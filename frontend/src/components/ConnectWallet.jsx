import { useWallet } from "../context/WalletContext.jsx";

function shorten(address) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export default function ConnectWallet() {
  const { account, supported, networkName, error, connect, disconnect } = useWallet();

  if (!account) {
    return (
      <div className="user">
        {error && <span className="error">{error}</span>}
        <button onClick={connect}>Connect MetaMask</button>
      </div>
    );
  }

  return (
    <div className="user">
      <span>
        {shorten(account)} on {networkName}
      </span>
      {!supported && (
        <span className="error">Switch MetaMask to Sepolia to continue.</span>
      )}
      <button className="secondary" onClick={disconnect}>
        Disconnect
      </button>
    </div>
  );
}
