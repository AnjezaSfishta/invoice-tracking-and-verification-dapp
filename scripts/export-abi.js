// Përdorimi: node scripts/export-abi.js [network]
// Shembull:  node scripts/export-abi.js sepolia
// Duhet ekzekutuar pas deploy-it (npx hardhat run scripts/deploy.js --network <network>)

const fs = require("fs");
const path = require("path");

const network = process.argv[2] || "localhost";
const root = path.join(__dirname, "..");

const deployFile = path.join(root, "deployments", `${network}.json`);
if (!fs.existsSync(deployFile)) {
  console.error(`Missing ${deployFile}`);
  console.error(`Run first: npx hardhat run scripts/deploy.js --network ${network}`);
  process.exit(1);
}

const { InvoiceRegistry: address } = JSON.parse(fs.readFileSync(deployFile, "utf8"));
if (!address) {
  console.error("InvoiceRegistry address not found in", deployFile);
  process.exit(1);
}

const artifactFile = path.join(
  root,
  "artifacts/contracts/InvoiceRegistry.sol/InvoiceRegistry.json"
);
if (!fs.existsSync(artifactFile)) {
  console.error("Artifact not found. Run: npx hardhat compile");
  process.exit(1);
}
const artifact = JSON.parse(fs.readFileSync(artifactFile, "utf8"));

const outDir = path.join(root, "frontend", "src", "contracts");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "InvoiceRegistry.json");

fs.writeFileSync(
  outFile,
  JSON.stringify({ network, address, abi: artifact.abi }, null, 2)
);
console.log(`Exported ABI and address (${address}) to ${outFile}`);
