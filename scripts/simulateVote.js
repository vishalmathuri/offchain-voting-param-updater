const { ethers } = require("hardhat");

async function main() {
  const [signer] = await ethers.getSigners();

  // 👇 Put your deployed contract address here
  const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

  const Contract = await ethers.getContractFactory("VotingParamUpdater");
  const contract = Contract.attach(contractAddress);

  const network = await ethers.provider.getNetwork();
  const chainId = Number(network.chainId);

  const nonce = await contract.nonce();
  const deadline = Math.floor(Date.now() / 1000) + 3600;
  const newValue = 77;

  const domain = {
    name: "VotingParamUpdater",
    version: "1",
    chainId: chainId,
    verifyingContract: contractAddress,
  };

  const types = {
    Update: [
      { name: "newValue", type: "uint256" },
      { name: "nonce", type: "uint256" },
      { name: "deadline", type: "uint256" },
    ],
  };

  const value = {
    newValue: newValue,
    nonce: nonce.toString(),
    deadline: deadline,
  };

  const signature = await signer.signTypedData(
    domain,
    types,
    value
  );

  const tx = await contract.updateParameter(
    newValue,
    deadline,
    signature
  );

  await tx.wait();

  console.log("Parameter updated successfully!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
