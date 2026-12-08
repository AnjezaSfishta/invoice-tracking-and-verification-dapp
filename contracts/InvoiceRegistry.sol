// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @notice Ruan hash-in SHA-256 të faturave (PDF) dhe lejon verifikimin e tyre.
/// PDF-ja vetë nuk ruhet kurrë on-chain, vetëm hash-i.
contract InvoiceRegistry {
    struct Record {
        address issuer;
        uint256 timestamp;
    }

    mapping(bytes32 => Record) private records;

    event InvoiceRegistered(
        bytes32 indexed hash,
        address indexed issuer,
        uint256 timestamp
    );

    function registerInvoice(bytes32 hash) external {
        require(hash != bytes32(0), "Empty hash");
        require(records[hash].timestamp == 0, "Already registered");

        records[hash] = Record({issuer: msg.sender, timestamp: block.timestamp});
        emit InvoiceRegistered(hash, msg.sender, block.timestamp);
    }

    function verifyInvoice(bytes32 hash)
        external
        view
        returns (bool registered, address issuer, uint256 timestamp)
    {
        Record memory r = records[hash];
        return (r.timestamp != 0, r.issuer, r.timestamp);
    }
}
