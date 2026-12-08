import { BrowserProvider, Contract, ZeroAddress } from "ethers";
// Gjenerohet nga: node scripts/export-abi.js <network>
import registry from "../contracts/InvoiceRegistry.json";

async function getContract(withSigner) {
  if (!window.ethereum) {
    throw new Error("MetaMask is not installed.");
  }
  if (registry.address === ZeroAddress) {
    throw new Error(
      "Contract address is not set. Deploy the contract and run scripts/export-abi.js."
    );
  }
  const provider = new BrowserProvider(window.ethereum);
  const runner = withSigner ? await provider.getSigner() : provider;
  return new Contract(registry.address, registry.abi, runner);
}

// Regjistron hash-in e faturës on-chain (MetaMask kërkon konfirmim)
export async function registerInvoice(hash) {
  const contract = await getContract(true);
  const tx = await contract.registerInvoice(hash);
  await tx.wait();
  return tx.hash;
}

// Lexon nëse hash-i është regjistruar (pa transaksion, pa pagesë)
export async function verifyInvoice(hash) {
  const contract = await getContract(false);
  const [registered, issuer, timestamp] = await contract.verifyInvoice(hash);
  return { registered, issuer, timestamp: Number(timestamp) };
}

// Mesazh i kuptueshëm nga gabimet e ethers/MetaMask
export function errorMessage(err) {
  if (err?.code === "ACTION_REJECTED") {
    return "You rejected the request in MetaMask.";
  }
  return err?.reason || err?.shortMessage || err?.message || "Something went wrong.";
}
