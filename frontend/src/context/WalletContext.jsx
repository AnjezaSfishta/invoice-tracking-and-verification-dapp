import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { BrowserProvider } from "ethers";

// Rrjetet e lejuara: Sepolia (testnet) dhe Hardhat lokal
export const SUPPORTED_CHAINS = {
  11155111: "Sepolia",
  31337: "Hardhat local",
};

const WalletContext = createContext(null);

export function WalletProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [error, setError] = useState("");

  const connect = useCallback(async () => {
    setError("");
    if (!window.ethereum) {
      setError("MetaMask is not installed. Install it from metamask.io.");
      return;
    }
    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      const network = await provider.getNetwork();
      setAccount(accounts[0]);
      setChainId(Number(network.chainId));
    } catch (err) {
      setError(err.shortMessage || err.message);
    }
  }, []);

  const disconnect = useCallback(() => {
    // MetaMask nuk lejon "disconnect" nga faqja; vetëm e harrojmë llogarinë këtu
    setAccount(null);
    setChainId(null);
  }, []);

  useEffect(() => {
    const eth = window.ethereum;
    if (!eth) return;

    // Rilidhu automatikisht nëse faqja është autorizuar më parë
    Promise.all([
      eth.request({ method: "eth_accounts" }),
      eth.request({ method: "eth_chainId" }),
    ])
      .then(([accounts, hexChainId]) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          setChainId(parseInt(hexChainId, 16));
        }
      })
      .catch(() => {});

    const onAccountsChanged = (accounts) => setAccount(accounts[0] ?? null);
    const onChainChanged = () => window.location.reload();

    eth.on("accountsChanged", onAccountsChanged);
    eth.on("chainChanged", onChainChanged);
    return () => {
      eth.removeListener("accountsChanged", onAccountsChanged);
      eth.removeListener("chainChanged", onChainChanged);
    };
  }, []);

  const supported = chainId !== null && chainId in SUPPORTED_CHAINS;
  const networkName = chainId === null ? "" : SUPPORTED_CHAINS[chainId] ?? `Chain ${chainId}`;

  return (
    <WalletContext.Provider
      value={{ account, chainId, supported, networkName, error, connect, disconnect }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  return useContext(WalletContext);
}
