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
    event StatusChanged(uint256 indexed id, Status from, Status to);

    // ---------- Modifiers ----------

    modifier exists(uint256 id) {
        require(id > 0 && id <= agreementCount, "Agreement not found");
        _;
    }

    modifier onlyCreator(uint256 id) {
        require(msg.sender == agreements[id].creator, "Only creator");
        _;
    }

    modifier onlyCounterparty(uint256 id) {
        require(msg.sender == agreements[id].counterparty, "Only counterparty");
        _;
    }

    modifier inStatus(uint256 id, Status expected) {
        require(agreements[id].status == expected, "Invalid status");
        _;
    }

    // ---------- Create ----------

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

    // ---------- Status transitions ----------
    // Draft -> Sent -> Signed -> Completed
    // Draft/Sent -> Cancelled

    function sendAgreement(uint256 id)
        external
        exists(id)
        onlyCreator(id)
        inStatus(id, Status.Draft)
    {
        _setStatus(id, Status.Sent);
    }

    function signAgreement(uint256 id)
        external
        exists(id)
        onlyCounterparty(id)
        inStatus(id, Status.Sent)
    {
        _setStatus(id, Status.Signed);
    }

    function completeAgreement(uint256 id)
        external
        exists(id)
        onlyCreator(id)
        inStatus(id, Status.Signed)
    {
        _setStatus(id, Status.Completed);
    }

    function cancelAgreement(uint256 id)
        external
        exists(id)
        onlyCreator(id)
    {
        Status current = agreements[id].status;
        require(
            current == Status.Draft || current == Status.Sent,
            "Cannot cancel in this status"
        );
        _setStatus(id, Status.Cancelled);
    }

    function _setStatus(uint256 id, Status to) internal {
        Status from = agreements[id].status;
        agreements[id].status = to;
        emit StatusChanged(id, from, to);
    }
}
