// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title ClaimLink
/// @notice 1:1 post-front payment claims: create → share link → pay → shared onchain receipt.
/// @dev Creditor does not lock funds. Payer sends exact amount; contract forwards to creditor.
///      Equal-split creates N independent 1:1 claims (not a group pot / escrow).
contract ClaimLink {
    uint256 public claimCount;

    uint256 public constant MAX_MEMO = 120;
    uint8 public constant MAX_PARTS = 8;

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
    event EqualClaimsCreated(
        address indexed creditor,
        uint256 indexed firstId,
        uint8 parts,
        uint128 eachAmount,
        string memo
    );

    error AmountZero();
    error MemoTooLong();
    error ClaimMissing();
    error NotOpen();
    error BadValue();
    error NotCreditor();
    error TransferFailed();
    error BadParts();

    /// @notice Create an open claim. Only gas is paid by the creditor.
    function createClaim(
        uint128 amount,
        string calldata memo
    ) external returns (uint256 id) {
        _validateMemo(memo);
        if (amount == 0) revert AmountZero();
        id = _mintClaim(msg.sender, amount, memo);
    }

    /// @notice Split a fronted total into N independent 1:1 claims (one link per friend).
    /// @dev Remainder wei from integer division is added to the first claim.
    ///      This is NOT a shared pot — each claim is paid separately to the creditor.
    function createEqualClaims(
        uint128 totalAmount,
        uint8 parts,
        string calldata memo
    ) external returns (uint256 firstId, uint8 created) {
        _validateMemo(memo);
        if (totalAmount == 0) revert AmountZero();
        if (parts < 2 || parts > MAX_PARTS) revert BadParts();

        uint128 each = totalAmount / parts;
        if (each == 0) revert AmountZero();
        uint128 remainder = totalAmount - (each * parts);

        firstId = claimCount + 1;
        for (uint8 i = 0; i < parts; ) {
            uint128 amt = each;
            if (i == 0) amt += remainder;
            _mintClaim(msg.sender, amt, memo);
            unchecked {
                ++i;
            }
        }
        created = parts;
        emit EqualClaimsCreated(msg.sender, firstId, parts, each, memo);
    }

    /// @notice Pay an open claim with exact value; funds go to the creditor.
    function pay(uint256 id) external payable {
        Claim storage c = claims[id];
        if (c.creditor == address(0)) revert ClaimMissing();
        if (c.status != Status.Open) revert NotOpen();
        if (msg.value != uint256(c.amount)) revert BadValue();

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

    function _validateMemo(string calldata memo) internal pure {
        if (bytes(memo).length > MAX_MEMO) revert MemoTooLong();
    }

    function _mintClaim(
        address creditor,
        uint128 amount,
        string calldata memo
    ) internal returns (uint256 id) {
        id = ++claimCount;
        claims[id] = Claim({
            creditor: creditor,
            amount: amount,
            createdAt: uint64(block.timestamp),
            paidAt: 0,
            status: Status.Open,
            payer: address(0),
            memo: memo
        });
        emit ClaimCreated(id, creditor, amount, memo);
    }
}
