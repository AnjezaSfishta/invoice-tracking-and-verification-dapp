const { expect } = require("chai");
const { ethers } = require("hardhat");
const {
  loadFixture,
} = require("@nomicfoundation/hardhat-toolbox/network-helpers");
const { anyValue } = require("@nomicfoundation/hardhat-chai-matchers/withArgs");

describe("InvoiceRegistry", function () {
  const hash = ethers.keccak256(ethers.toUtf8Bytes("invoice-1.pdf"));

  async function deployFixture() {
    const [issuer, other] = await ethers.getSigners();
    const registry = await ethers.deployContract("InvoiceRegistry");
    await registry.waitForDeployment();
    return { registry, issuer, other };
  }

  it("registers a hash and verifies it", async function () {
    const { registry, issuer } = await loadFixture(deployFixture);
    await registry.registerInvoice(hash);

    const [registered, savedIssuer, timestamp] = await registry.verifyInvoice(hash);
    expect(registered).to.equal(true);
    expect(savedIssuer).to.equal(issuer.address);
    expect(timestamp).to.be.gt(0);
  });

  it("emits InvoiceRegistered", async function () {
    const { registry, issuer } = await loadFixture(deployFixture);
    await expect(registry.registerInvoice(hash))
      .to.emit(registry, "InvoiceRegistered")
      .withArgs(hash, issuer.address, anyValue);
  });

  it("returns false for an unknown hash", async function () {
    const { registry } = await loadFixture(deployFixture);
    const [registered] = await registry.verifyInvoice(hash);
    expect(registered).to.equal(false);
  });

  it("rejects a duplicate hash", async function () {
    const { registry, other } = await loadFixture(deployFixture);
    await registry.registerInvoice(hash);
    await expect(
      registry.connect(other).registerInvoice(hash)
    ).to.be.revertedWith("Already registered");
  });

  it("rejects an empty hash", async function () {
    const { registry } = await loadFixture(deployFixture);
    await expect(registry.registerInvoice(ethers.ZeroHash)).to.be.revertedWith(
      "Empty hash"
    );
  });
});
