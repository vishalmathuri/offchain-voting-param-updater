const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("OffchainVotingParamUpdater (Gas Optimized)", function () {
  let contract;
  let owner, signer1, signer2, signer3, other;

  const DOMAIN_NAME = "OffchainVoting";
  const DOMAIN_VERSION = "1";

  beforeEach(async function () {
    [owner, signer1, signer2, signer3, other] =
      await ethers.getSigners();

    const Contract = await ethers.getContractFactory(
      "OffchainVotingParamUpdater"
    );

    contract = await Contract.deploy(
      [signer1.address, signer2.address, signer3.address],
      2
    );

    await contract.waitForDeployment();
  });

  async function signVote(signer, vote) {
    const chainId = (await ethers.provider.getNetwork()).chainId;

    const domain = {
      name: DOMAIN_NAME,
      version: DOMAIN_VERSION,
      chainId,
      verifyingContract: await contract.getAddress(),
    };

    const types = {
      Vote: [
        { name: "proposalId", type: "uint256" },
        { name: "newValue", type: "uint256" },
        { name: "nonce", type: "uint256" },
        { name: "deadline", type: "uint256" },
      ],
    };

    return await signer.signTypedData(domain, types, vote);
  }

  async function getSortedSignatures(vote, signers) {
    const sigData = [];

    for (let signer of signers) {
      const sig = await signVote(signer, vote);
      sigData.push({
        address: signer.address.toLowerCase(),
        signature: sig,
      });
    }

    sigData.sort((a, b) => a.address.localeCompare(b.address));

    return sigData.map((s) => s.signature);
  }

  it("Should update parameter with valid sorted signatures", async function () {
    const vote = {
      proposalId: 1,
      newValue: 42,
      nonce: 0,
      deadline: Math.floor(Date.now() / 1000) + 3600,
    };

    const signatures = await getSortedSignatures(vote, [
      signer1,
      signer2,
    ]);

    await contract.updateParameter(vote, signatures);

    expect(await contract.parameter()).to.equal(42);
  });

  it("Should revert if signatures are not sorted", async function () {
    const vote = {
      proposalId: 2,
      newValue: 55,
      nonce: 0,
      deadline: Math.floor(Date.now() / 1000) + 3600,
    };

    const sig1 = await signVote(signer1, vote);
    const sig2 = await signVote(signer2, vote);

    // Determine correct sorted order first
    const addr1 = signer1.address.toLowerCase();
    const addr2 = signer2.address.toLowerCase();

    const correctOrder =
      addr1 < addr2 ? [sig1, sig2] : [sig2, sig1];

    // Reverse to force invalid order
    const wrongOrder = [...correctOrder].reverse();

    await expect(
      contract.updateParameter(vote, wrongOrder)
    ).to.be.revertedWithCustomError(
      contract,
      "SignaturesNotSorted"
    );
  });

  it("Should revert if not enough signatures", async function () {
    const vote = {
      proposalId: 3,
      newValue: 50,
      nonce: 0,
      deadline: Math.floor(Date.now() / 1000) + 3600,
    };

    const signatures = await getSortedSignatures(vote, [signer1]);

    await expect(
      contract.updateParameter(vote, signatures)
    ).to.be.revertedWithCustomError(
      contract,
      "NotEnoughSignatures"
    );
  });

  it("Should revert if signature expired", async function () {
    const vote = {
      proposalId: 4,
      newValue: 99,
      nonce: 0,
      deadline: Math.floor(Date.now() / 1000) - 10,
    };

    const signatures = await getSortedSignatures(vote, [
      signer1,
      signer2,
    ]);

    await expect(
      contract.updateParameter(vote, signatures)
    ).to.be.revertedWithCustomError(
      contract,
      "SignatureExpired"
    );
  });

  it("Should prevent replay attack (nonce based)", async function () {
    const vote = {
      proposalId: 5,
      newValue: 77,
      nonce: 0,
      deadline: Math.floor(Date.now() / 1000) + 3600,
    };

    const signatures = await getSortedSignatures(vote, [
      signer1,
      signer2,
    ]);

    await contract.updateParameter(vote, signatures);

    await expect(
      contract.updateParameter(vote, signatures)
    ).to.be.revertedWithCustomError(
      contract,
      "InvalidNonce"
    );
  });

  it("Should revert if signer not authorized", async function () {
    const vote = {
      proposalId: 6,
      newValue: 88,
      nonce: 0,
      deadline: Math.floor(Date.now() / 1000) + 3600,
    };

    const signatures = await getSortedSignatures(vote, [
      signer1,
      other,
    ]);

    await expect(
      contract.updateParameter(vote, signatures)
    ).to.be.revertedWithCustomError(
      contract,
      "InvalidSigner"
    );
  });

  it("Should increment nonce after execution", async function () {
    const vote = {
      proposalId: 7,
      newValue: 33,
      nonce: 0,
      deadline: Math.floor(Date.now() / 1000) + 3600,
    };

    const signatures = await getSortedSignatures(vote, [
      signer1,
      signer2,
    ]);

    await contract.updateParameter(vote, signatures);

    expect(await contract.proposalNonces(7)).to.equal(1);
  });
});
