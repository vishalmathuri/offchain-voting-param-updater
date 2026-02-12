const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("VotingParamUpdater", function () {
  async function deployFixture() {
    const [signer, attacker] = await ethers.getSigners();

    const Contract = await ethers.getContractFactory(
      "VotingParamUpdater"
    );

    const contract = await Contract.deploy(signer.address);

    return { contract, signer, attacker };
  }

  it("Valid signature should update parameter", async function () {
    const { contract, signer } = await deployFixture();

    const network = await ethers.provider.getNetwork();
    const chainId = Number(network.chainId);

    const nonce = await contract.nonce();
    const deadline = Math.floor(Date.now() / 1000) + 3600;

    const domain = {
      name: "VotingParamUpdater",
      version: "1",
      chainId,
      verifyingContract: await contract.getAddress(),
    };

    const types = {
      Update: [
        { name: "newValue", type: "uint256" },
        { name: "nonce", type: "uint256" },
        { name: "deadline", type: "uint256" },
      ],
    };

    const value = {
      newValue: 500,
      nonce: nonce.toString(),
      deadline,
    };

    const signature = await signer.signTypedData(
      domain,
      types,
      value
    );

    await contract.updateParameter(500, deadline, signature);

    expect(await contract.parameter()).to.equal(500);
  });

  it("Invalid signer should fail", async function () {
    const { contract, attacker } = await deployFixture();

    const network = await ethers.provider.getNetwork();
    const chainId = Number(network.chainId);

    const nonce = await contract.nonce();
    const deadline = Math.floor(Date.now() / 1000) + 3600;

    const domain = {
      name: "VotingParamUpdater",
      version: "1",
      chainId,
      verifyingContract: await contract.getAddress(),
    };

    const types = {
      Update: [
        { name: "newValue", type: "uint256" },
        { name: "nonce", type: "uint256" },
        { name: "deadline", type: "uint256" },
      ],
    };

    const value = {
      newValue: 1000,
      nonce: nonce.toString(),
      deadline,
    };

    const signature = await attacker.signTypedData(
      domain,
      types,
      value
    );

    await expect(
      contract.updateParameter(1000, deadline, signature)
    ).to.be.revertedWith("Invalid signature");
  });

  it("Expired signature should fail", async function () {
    const { contract, signer } = await deployFixture();

    const network = await ethers.provider.getNetwork();
    const chainId = Number(network.chainId);

    const nonce = await contract.nonce();
    const deadline = Math.floor(Date.now() / 1000) - 10;

    const domain = {
      name: "VotingParamUpdater",
      version: "1",
      chainId,
      verifyingContract: await contract.getAddress(),
    };

    const types = {
      Update: [
        { name: "newValue", type: "uint256" },
        { name: "nonce", type: "uint256" },
        { name: "deadline", type: "uint256" },
      ],
    };

    const value = {
      newValue: 300,
      nonce: nonce.toString(),
      deadline,
    };

    const signature = await signer.signTypedData(
      domain,
      types,
      value
    );

    await expect(
      contract.updateParameter(300, deadline, signature)
    ).to.be.revertedWith("Signature expired");
  });
});
