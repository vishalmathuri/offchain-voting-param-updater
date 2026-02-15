# 🗳 Voting Parameter Updater (EIP-712 Off-Chain Governance)

## 📌 Overview

This project implements an **off-chain voting mechanism** to securely update a single on-chain configuration parameter using **EIP-712 signature verification**.

The smart contract stores a `uint256` configuration parameter that can only be updated after collecting valid signatures from authorized signers that meet a defined threshold.

The system demonstrates:

* Off-chain vote simulation
* EIP-712 typed structured data signing
* On-chain signature verification
* Threshold-based approval logic
* Hardhat test coverage
* Deployment & verification on Sepolia

---

## 🛠 Technologies Used

* Solidity
* Hardhat
* Ethers.js
* Node.js
* OpenZeppelin (EIP712 & ECDSA)

---

## 📂 Project Structure

```
contracts/
  └── VotingParamUpdater.sol

scripts/
  ├── deploy.js
  └── simulateVote.js

test/
  └── VotingParamUpdater.test.js

hardhat.config.js
constructorArgs.js
```

---

## 🔐 Smart Contract Features

* Stores a single `uint256 public configParam`
* Maintains authorized signer list
* Enforces threshold-based approvals
* Implements EIP-712 typed data hashing
* Verifies signatures using `ECDSA.recover`
* Prevents invalid or unauthorized updates

---

## 🧠 How It Works

1. Off-chain vote is simulated.
2. Signers generate EIP-712 signatures.
3. Signatures are collected.
4. Transaction is submitted to the contract.
5. Contract verifies:

   * Signature validity
   * Authorized signers
   * Threshold requirement
6. If valid → parameter is updated on-chain.

---

## 🚀 Installation

```bash
git clone https://github.com/vishalmathuri/offchain-voting-param-updater
cd your-repo
npm install
```

---

## 🔨 Compile

```bash
npx hardhat compile
```

---

## 🧪 Run Tests

```bash
npx hardhat test
```

Tests include:

* ✅ Valid signature update
* ❌ Invalid signer
* ❌ Below threshold
* ❌ Duplicate signatures
* ❌ Tampered message data

---

## 🗳 Simulate Off-Chain Voting

Run the vote simulation script:

```bash
npx hardhat run scripts/simulateVote.js --network sepolia
```

The script:

* Creates EIP-712 typed data
* Generates signatures
* Submits transaction
* Prints transaction hash
* Confirms updated parameter value

---

## 🌐 Deploy to Sepolia

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

---

## 🔍 Verify on Sepolia

```bash
npx hardhat verify --network sepolia \
<DEPLOYED_CONTRACT_ADDRESS> \
--constructor-args constructorArgs.js
```

---

## 📡 Sepolia Deployment

Network: Sepolia Testnet
Contract: (Add your Etherscan link here)

Example:

```
https://sepolia.etherscan.io/address/YOUR_CONTRACT_ADDRESS
```

---

## 📑 EIP-712 Details

The contract implements:

* Domain Separator
* Typed Data Hashing
* Structured Vote message
* Signature recovery using OpenZeppelin ECDSA

This ensures:

* Gas-efficient verification
* Replay protection (if nonce implemented)
* Secure signer authentication

---

## 🧾 Example Vote Message

```json
{
  "newValue": 25,
  "nonce": 1
}
```

Signed off-chain using `_signTypedData()`.

---

## 📌 Key Deliverables

* ✔ VotingParamUpdater.sol
* ✔ Off-chain vote simulation script
* ✔ EIP-712 signature verification
* ✔ Hardhat test suite
* ✔ Sepolia deployment & verification

---

## 🏁 Conclusion

This project demonstrates a secure off-chain governance pattern where multiple authorized signers approve parameter updates through EIP-712 signatures before state changes occur on-chain.

It showcases:

* Signature-based authorization
* Threshold multi-sig logic
* Real testnet deployment
* End-to-end vote execution

---
