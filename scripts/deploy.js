const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

function saveDeployment(addresses) {
  const dir = path.join(__dirname, "..", "deployments");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${hre.network.name}.json`);
  fs.writeFileSync(file, JSON.stringify(addresses, null, 2));
  console.log("Saved addresses to", file);
}

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Network:", hre.network.name);
  console.log("Deploying with account:", deployer.address);

  const agreement = await hre.ethers.deployContract("ContractAgreement");
  await agreement.waitForDeployment();
  const agreementAddress = await agreement.getAddress();
  console.log("ContractAgreement deployed to:", agreementAddress);

  saveDeployment({ ContractAgreement: agreementAddress });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
