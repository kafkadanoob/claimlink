// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title ClaimLink
/// @notice 1:1 post-front payment claims: create → share link → pay → shared onchain receipt.
/// @dev Creditor does not lock funds. Payer sends exact amount; contract forwards to creditor.
contract ClaimLink {
    uint256 public claimCount;

    uint256 public constant MAX_MEMO = 120;

    enum Status {
        Open,
        Paid,
        Cancelled
    }

    struct Claim {
        address creditor;
        uint128 amount;
        uint64 createdAt;
        uint64 paidAt;
        Status status;
        address payer;
        string memo;
    }

    mapping(uint256 => Claim) public claims;

    event ClaimCreated(
        uint256 indexed id,
        address indexed creditor,
        uint128 amount,
        string memo
    );
    event ClaimPaid(uint256 indexed id, address indexed payer, uint128 amount);
    event ClaimCancelled(uint256 indexed id, address indexed creditor);

    error AmountZero();
    error MemoTooLong();
    error ClaimMissing();
    error NotOpen();
    error BadValue();
    error NotCreditor();
    error TransferFailed();

    /// @notice Create an open claim. Only gas is paid by the creditor.
    /// @param amount Amount in wei the debtor must pay exactly
    /// @param memo Short human memo (max 120 bytes)
    function createClaim(
        uint128 amount,
        string calldata memo
    ) external returns (uint256 id) {
        if (amount == 0) revert AmountZero();
        if (bytes(memo).length > MAX_MEMO) revert MemoTooLong();

        id = ++claimCount;
        claims[id] = Claim({
            creditor: msg.sender,
            amount: amount,
            createdAt: uint64(block.timestamp),
            paidAt: 0,
            status: Status.Open,
            payer: address(0),
            memo: memo
        });

        emit ClaimCreated(id, msg.sender, amount, memo);
    }

    /// @notice Pay an open claim with exact value; funds go to the creditor.
    function pay(uint256 id) external payable {
        Claim storage c = claims[id];
        if (c.creditor == address(0)) revert ClaimMissing();
        if (c.status != Status.Open) revert NotOpen();
        if (msg.value != uint256(c.amount)) revert BadValue();

        // Effects before interaction
        c.status = Status.Paid;
        c.payer = msg.sender;
        c.paidAt = uint64(block.timestamp);

        (bool ok, ) = c.creditor.call{value: msg.value}("");
        if (!ok) revert TransferFailed();

        emit ClaimPaid(id, msg.sender, c.amount);
    }

    /// @notice Creditor cancels an open claim (e.g. paid cash offline).
    function cancel(uint256 id) external {
        Claim storage c = claims[id];
        if (c.creditor != msg.sender) revert NotCreditor();
        if (c.status != Status.Open) revert NotOpen();

        c.status = Status.Cancelled;
        emit ClaimCancelled(id, msg.sender);
    }

    function getClaim(uint256 id) external view returns (Claim memory) {
        return claims[id];
    }
}
