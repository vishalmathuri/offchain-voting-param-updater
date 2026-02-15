const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("Deploying with:", deployer.address);

  const initialSigners = [
    "0xad707E8BBE2bA3a1A3DeDB12009F080021AAc315",
    "0x9CF372227cf27996B7BBC4dE0ed257DcA21d166e",
    "0x51a9d7dF5Ee7db19805955f6654C0cBC797adbDF",
  ];

  const threshold = 2;

  const Contract = await hre.ethers.getContractFactory(
    "OffchainVotingParamUpdater"
  );

  const contract = await Contract.deploy(
    initialSigners,
    threshold
  );

  await contract.waitForDeployment();

  const address = await contract.getAddress();

  console.log("Contract deployed to:", address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
