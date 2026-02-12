const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  const Contract = await ethers.getContractFactory(
    "VotingParamUpdater"
  );

  const contract = await Contract.deploy(deployer.address);

  await contract.waitForDeployment();

  console.log("Contract deployed at:", await contract.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
