// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ContractAgreement {
    enum Status {
        Draft,
        Sent,
        Signed,
        Completed,
        Cancelled
    }

    struct Agreement {
        uint256 id;
        address creator;
        address counterparty;
        string title;
        string documentHash;
        uint256 amount;
        Status status;
        uint256 createdAt;
    }

    uint256 public agreementCount;
    mapping(uint256 => Agreement) public agreements;

    event AgreementCreated(
        uint256 indexed id,
        address indexed creator,
        address indexed counterparty
    );

    function createAgreement(
        address counterparty,
        string calldata title,
        string calldata documentHash,
        uint256 amount
    ) external returns (uint256) {
        require(counterparty != address(0), "Invalid counterparty");
        require(counterparty != msg.sender, "Counterparty must differ");
        require(bytes(title).length > 0, "Title required");

        agreementCount++;
        agreements[agreementCount] = Agreement({
            id: agreementCount,
            creator: msg.sender,
            counterparty: counterparty,
            title: title,
            documentHash: documentHash,
            amount: amount,
            status: Status.Draft,
            createdAt: block.timestamp
        });

        emit AgreementCreated(agreementCount, msg.sender, counterparty);
        return agreementCount;
    }
}
