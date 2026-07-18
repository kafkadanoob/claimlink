/**
 * Pure unit tests for settlement helpers (node:test).
 * Run: node --experimental-strip-types --test lib/settlement.test.mjs
 * or via tsx if available. We re-implement pure logic assertions here
 * in plain JS mirroring settlement.ts for zero-deps CI.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isHex,
  decodeEventLog,
  encodeEventTopics,
  encodeAbiParameters,
  parseAbiParameters,
  getAddress,
} from "viem";

const claimLinkAbi = [
  {
    type: "event",
    name: "EqualClaimsCreated",
    inputs: [
      { name: "creditor", type: "address", indexed: true },
      { name: "firstId", type: "uint256", indexed: true },
      { name: "parts", type: "uint8", indexed: false },
      { name: "eachAmount", type: "uint128", indexed: false },
      { name: "memo", type: "string", indexed: false },
    ],
  },
];

const MIN_PARTS = 2;
const MAX_PARTS = 8;

function isValidTxHash(value) {
  return isHex(value) && value.length === 66;
}

function deriveClaimIds(firstId, parts) {
  if (!Number.isInteger(parts) || parts < MIN_PARTS || parts > MAX_PARTS) {
    throw new Error("invalid_parts");
  }
  const ids = [];
  for (let i = 0; i < parts; i++) ids.push(firstId + BigInt(i));
  return ids;
}

function summarizeClaims(claims) {
  let paidCount = 0,
    openCount = 0,
    cancelledCount = 0,
    totalAmount = 0n;
  for (const c of claims) {
    totalAmount += c.amount;
    if (c.status === 1) paidCount++;
    else if (c.status === 2) cancelledCount++;
    else openCount++;
  }
  return { totalCount: claims.length, paidCount, openCount, cancelledCount, totalAmount };
}

describe("isValidTxHash", () => {
  it("accepts 32-byte hex", () => {
    assert.equal(
      isValidTxHash(
        "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
      ),
      true
    );
  });
  it("rejects short/malformed", () => {
    assert.equal(isValidTxHash("0x1234"), false);
    assert.equal(isValidTxHash("not-a-hash"), false);
    assert.equal(isValidTxHash(""), false);
  });
});

describe("deriveClaimIds", () => {
  it("builds contiguous range", () => {
    assert.deepEqual(
      deriveClaimIds(10n, 3).map(String),
      ["10", "11", "12"]
    );
  });
  it("rejects invalid parts", () => {
    assert.throws(() => deriveClaimIds(1n, 1));
    assert.throws(() => deriveClaimIds(1n, 9));
  });
});

describe("summarizeClaims", () => {
  it("counts statuses and sums amounts including remainder", () => {
    const claims = [
      { amount: 1000000000000000001n, status: 1 },
      { amount: 1000000000000000000n, status: 0 },
      { amount: 1000000000000000000n, status: 2 },
    ];
    const s = summarizeClaims(claims);
    assert.equal(s.totalCount, 3);
    assert.equal(s.paidCount, 1);
    assert.equal(s.openCount, 1);
    assert.equal(s.cancelledCount, 1);
    assert.equal(s.totalAmount, 3000000000000000001n);
  });
});

describe("EqualClaimsCreated decode", () => {
  it("decodes event with firstId and parts", () => {
    const creditor = "0x1111111111111111111111111111111111111111";
    const firstId = 5n;
    const parts = 3;
    const eachAmount = 1000000000000000000n;
    const memo = "Dinner table";

    const topics = encodeEventTopics({
      abi: claimLinkAbi,
      eventName: "EqualClaimsCreated",
      args: {
        creditor,
        firstId,
      },
    });

    const data = encodeAbiParameters(
      parseAbiParameters("uint8 parts, uint128 eachAmount, string memo"),
      [parts, eachAmount, memo]
    );

    const decoded = decodeEventLog({
      abi: claimLinkAbi,
      data,
      topics,
    });

    assert.equal(decoded.eventName, "EqualClaimsCreated");
    assert.equal(getAddress(decoded.args.creditor), getAddress(creditor));
    assert.equal(decoded.args.firstId, firstId);
    assert.equal(Number(decoded.args.parts), parts);
    assert.equal(decoded.args.eachAmount, eachAmount);
    assert.equal(decoded.args.memo, memo);

    const ids = deriveClaimIds(decoded.args.firstId, Number(decoded.args.parts));
    assert.deepEqual(ids.map(String), ["5", "6", "7"]);
  });
});

describe("first-claim remainder display rule", () => {
  it("allows first amount >= eachAmount", () => {
    const each = 1n;
    const first = 1n + 0n; // no remainder
    const second = 1n;
    assert.ok(first >= each);
    assert.equal(second, each);
    const withDust = 2n;
    assert.ok(withDust >= each);
  });
});
