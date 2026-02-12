// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/EIP712.sol";

contract VotingParamUpdater is EIP712 {
    using ECDSA for bytes32;

    uint256 public parameter;
    uint256 public nonce;
    address public immutable authorizedSigner;

    bytes32 private constant UPDATE_TYPEHASH =
        keccak256(
            "Update(uint256 newValue,uint256 nonce,uint256 deadline)"
        );

    event ParameterUpdated(uint256 newValue, uint256 nonce);

    constructor(address _authorizedSigner)
        EIP712("VotingParamUpdater", "1")
    {
        authorizedSigner = _authorizedSigner;
    }

    function updateParameter(
        uint256 newValue,
        uint256 deadline,
        bytes calldata signature
    ) external {
        require(block.timestamp <= deadline, "Signature expired");

        bytes32 structHash = keccak256(
            abi.encode(
                UPDATE_TYPEHASH,
                newValue,
                nonce,
                deadline
            )
        );

        bytes32 digest = _hashTypedDataV4(structHash);

        address recoveredSigner = digest.recover(signature);

        require(
            recoveredSigner == authorizedSigner,
            "Invalid signature"
        );

        parameter = newValue;

        emit ParameterUpdated(newValue, nonce);

        nonce++;
    }
}