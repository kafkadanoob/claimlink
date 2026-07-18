import { expect } from "chai";
import { ethers } from "hardhat";
import { ClaimLink } from "../typechain-types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

describe("ClaimLink", function () {
  let claimLink: ClaimLink;
  let creditor: HardhatEthersSigner;
  let debtor: HardhatEthersSigner;
  let other: HardhatEthersSigner;

  const amount = ethers.parseEther("0.5");
  const memo = "Uber from airport";

  beforeEach(async function () {
    [creditor, debtor, other] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("ClaimLink");
    claimLink = (await Factory.deploy()) as unknown as ClaimLink;
    await claimLink.waitForDeployment();
  });

  it("creates an open claim", async function () {
    await expect(claimLink.connect(creditor).createClaim(amount, memo))
      .to.emit(claimLink, "ClaimCreated")
      .withArgs(1n, creditor.address, amount, memo);

    const c = await claimLink.getClaim(1);
    expect(c.creditor).to.equal(creditor.address);
    expect(c.amount).to.equal(amount);
    expect(c.status).to.equal(0); // Open
    expect(c.memo).to.equal(memo);
    expect(c.payer).to.equal(ethers.ZeroAddress);
    expect(await claimLink.claimCount()).to.equal(1n);
  });

  it("pays exact amount to creditor", async function () {
    await claimLink.connect(creditor).createClaim(amount, memo);

    const before = await ethers.provider.getBalance(creditor.address);
    await expect(claimLink.connect(debtor).pay(1, { value: amount }))
      .to.emit(claimLink, "ClaimPaid")
      .withArgs(1n, debtor.address, amount);

    const after = await ethers.provider.getBalance(creditor.address);
    expect(after - before).to.equal(amount);

    const c = await claimLink.getClaim(1);
    expect(c.status).to.equal(1); // Paid
    expect(c.payer).to.equal(debtor.address);
    expect(c.paidAt).to.be.gt(0);
  });

  it("reverts on wrong pay amount", async function () {
    await claimLink.connect(creditor).createClaim(amount, memo);
    await expect(
      claimLink.connect(debtor).pay(1, { value: ethers.parseEther("0.1") })
    ).to.be.revertedWithCustomError(claimLink, "BadValue");
  });

  it("reverts double pay", async function () {
    await claimLink.connect(creditor).createClaim(amount, memo);
    await claimLink.connect(debtor).pay(1, { value: amount });
    await expect(
      claimLink.connect(other).pay(1, { value: amount })
    ).to.be.revertedWithCustomError(claimLink, "NotOpen");
  });

  it("allows creditor cancel and blocks pay after", async function () {
    await claimLink.connect(creditor).createClaim(amount, memo);
    await expect(claimLink.connect(creditor).cancel(1))
      .to.emit(claimLink, "ClaimCancelled")
      .withArgs(1n, creditor.address);

    const c = await claimLink.getClaim(1);
    expect(c.status).to.equal(2); // Cancelled

    await expect(
      claimLink.connect(debtor).pay(1, { value: amount })
    ).to.be.revertedWithCustomError(claimLink, "NotOpen");
  });

  it("reverts cancel by non-creditor", async function () {
    await claimLink.connect(creditor).createClaim(amount, memo);
    await expect(
      claimLink.connect(debtor).cancel(1)
    ).to.be.revertedWithCustomError(claimLink, "NotCreditor");
  });

  it("reverts zero amount and long memo", async function () {
    await expect(
      claimLink.connect(creditor).createClaim(0, memo)
    ).to.be.revertedWithCustomError(claimLink, "AmountZero");

    const long = "x".repeat(121);
    await expect(
      claimLink.connect(creditor).createClaim(amount, long)
    ).to.be.revertedWithCustomError(claimLink, "MemoTooLong");
  });

  it("reverts pay on missing claim", async function () {
    await expect(
      claimLink.connect(debtor).pay(99, { value: amount })
    ).to.be.revertedWithCustomError(claimLink, "ClaimMissing");
  });
});
