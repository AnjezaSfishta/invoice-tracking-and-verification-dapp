const { expect } = require("chai");
const { ethers } = require("hardhat");
const {
  loadFixture,
} = require("@nomicfoundation/hardhat-toolbox/network-helpers");

const Status = { Draft: 0, Sent: 1, Signed: 2, Completed: 3, Cancelled: 4 };

describe("ContractAgreement", function () {
  async function deployFixture() {
    const [creator, counterparty, stranger] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("ContractAgreement");
    const agreement = await Factory.deploy();
    await agreement.waitForDeployment();

    await agreement
      .connect(creator)
      .createAgreement(counterparty.address, "Website project", "ipfs://hash", 1000);

    return { agreement, creator, counterparty, stranger };
  }

  async function statusOf(agreement, id) {
    return (await agreement.agreements(id)).status;
  }

  describe("creation", function () {
    it("creates an agreement in Draft status", async function () {
      const { agreement, creator, counterparty } = await loadFixture(deployFixture);
      const a = await agreement.agreements(1);
      expect(a.creator).to.equal(creator.address);
      expect(a.counterparty).to.equal(counterparty.address);
      expect(a.status).to.equal(Status.Draft);
      expect(await agreement.agreementCount()).to.equal(1);
    });

    it("rejects an empty title", async function () {
      const { agreement, counterparty } = await loadFixture(deployFixture);
      await expect(
        agreement.createAgreement(counterparty.address, "", "hash", 1)
      ).to.be.revertedWith("Title required");
    });

    it("rejects creator as counterparty", async function () {
      const { agreement, creator } = await loadFixture(deployFixture);
      await expect(
        agreement.createAgreement(creator.address, "Title", "hash", 1)
      ).to.be.revertedWith("Counterparty must differ");
    });
  });

  describe("status flow", function () {
    it("follows Draft -> Sent -> Signed -> Completed", async function () {
      const { agreement, creator, counterparty } = await loadFixture(deployFixture);

      await agreement.connect(creator).sendAgreement(1);
      expect(await statusOf(agreement, 1)).to.equal(Status.Sent);

      await agreement.connect(counterparty).signAgreement(1);
      expect(await statusOf(agreement, 1)).to.equal(Status.Signed);

      await agreement.connect(creator).completeAgreement(1);
      expect(await statusOf(agreement, 1)).to.equal(Status.Completed);
    });

    it("emits StatusChanged", async function () {
      const { agreement, creator } = await loadFixture(deployFixture);
      await expect(agreement.connect(creator).sendAgreement(1))
        .to.emit(agreement, "StatusChanged")
        .withArgs(1, Status.Draft, Status.Sent);
    });

    it("allows cancelling in Draft and Sent", async function () {
      const { agreement, creator } = await loadFixture(deployFixture);
      await agreement.connect(creator).cancelAgreement(1);
      expect(await statusOf(agreement, 1)).to.equal(Status.Cancelled);
    });

    it("does not allow cancelling after signing", async function () {
      const { agreement, creator, counterparty } = await loadFixture(deployFixture);
      await agreement.connect(creator).sendAgreement(1);
      await agreement.connect(counterparty).signAgreement(1);
      await expect(
        agreement.connect(creator).cancelAgreement(1)
      ).to.be.revertedWith("Cannot cancel in this status");
    });

    it("does not allow skipping steps", async function () {
      const { agreement, counterparty } = await loadFixture(deployFixture);
      await expect(
        agreement.connect(counterparty).signAgreement(1)
      ).to.be.revertedWith("Invalid status");
    });
  });

  describe("role checks", function () {
    it("only the creator can send", async function () {
      const { agreement, stranger } = await loadFixture(deployFixture);
      await expect(
        agreement.connect(stranger).sendAgreement(1)
      ).to.be.revertedWith("Only creator");
    });

    it("only the counterparty can sign", async function () {
      const { agreement, creator } = await loadFixture(deployFixture);
      await agreement.connect(creator).sendAgreement(1);
      await expect(
        agreement.connect(creator).signAgreement(1)
      ).to.be.revertedWith("Only counterparty");
    });

    it("reverts for a non-existing agreement", async function () {
      const { agreement, creator } = await loadFixture(deployFixture);
      await expect(
        agreement.connect(creator).sendAgreement(99)
      ).to.be.revertedWith("Agreement not found");
    });
  });
});
