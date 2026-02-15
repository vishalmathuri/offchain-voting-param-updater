// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract OffchainVotingParamUpdater is EIP712, Ownable {
    using ECDSA for bytes32;

    string private constant SIGNING_DOMAIN = "OffchainVoting";
    string private constant SIGNATURE_VERSION = "1";

    bytes32 private constant VOTE_TYPEHASH =
        keccak256(
            "Vote(uint256 proposalId,uint256 newValue,uint256 nonce,uint256 deadline)"
        );

    // =========================
    // Custom Errors (Cheaper)
    // =========================
    error SignatureExpired();
    error NotEnoughSignatures();
    error InvalidNonce();
    error ProposalAlreadyExecuted();
    error InvalidSigner();
    error SignaturesNotSorted();

    uint256 public parameter;
    uint256 public threshold;

    mapping(bytes32 => bool) public executed;
    mapping(uint256 => uint256) public proposalNonces;
    mapping(address => bool) public isSigner;

    event ParameterUpdated(uint256 proposalId, uint256 newValue);

    constructor(address[] memory initialSigners, uint256 _threshold)
        EIP712(SIGNING_DOMAIN, SIGNATURE_VERSION)
        Ownable(msg.sender)
    {
        uint256 length = initialSigners.length;
        require(length >= _threshold, "Invalid threshold");

        for (uint256 i; i < length; ) {
            isSigner[initialSigners[i]] = true;
            unchecked { ++i; }
        }

        threshold = _threshold;
    }

    struct Vote {
        uint256 proposalId;
        uint256 newValue;
        uint256 nonce;
        uint256 deadline;
    }

    function updateParameter(
        Vote calldata vote,
        bytes[] calldata signatures
    ) external {
        if (block.timestamp > vote.deadline) revert SignatureExpired();
        if (signatures.length < threshold) revert NotEnoughSignatures();
        if (vote.nonce != proposalNonces[vote.proposalId]) revert InvalidNonce();

        bytes32 structHash = keccak256(
            abi.encode(
                VOTE_TYPEHASH,
                vote.proposalId,
                vote.newValue,
                vote.nonce,
                vote.deadline
            )
        );

        bytes32 digest = _hashTypedDataV4(structHash);

        if (executed[digest]) revert ProposalAlreadyExecuted();

        uint256 valid;
        address lastSigner;

        for (uint256 i; i < signatures.length; ) {
            address signer = digest.recover(signatures[i]);

            if (!isSigner[signer]) revert InvalidSigner();

            // Enforce sorted unique signatures
            if (signer <= lastSigner) revert SignaturesNotSorted();

            lastSigner = signer;

            unchecked {
                ++valid;
                ++i;
            }
        }

        if (valid < threshold) revert NotEnoughSignatures();

        executed[digest] = true;
        proposalNonces[vote.proposalId]++;

        parameter = vote.newValue;

        emit ParameterUpdated(vote.proposalId, vote.newValue);
    }
}
