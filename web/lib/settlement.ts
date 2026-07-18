import {
  decodeEventLog,
  type Hex,
  type Log,
  type TransactionReceipt,
  isHex,
  getAddress,
} from "viem";
import {
  claimLinkAbi,
  CLAIMLINK_ADDRESS,
  type Claim,
} from "@/lib/contracts";

export const MIN_PARTS = 2;
export const MAX_PARTS = 8;

export type SettlementErrorCode =
  | "invalid_url"
  | "wrong_tx"
  | "pending"
  | "unavailable"
  | "integrity"
  | "reverted";

export type SettlementBatchMeta = {
  creditor: `0x${string}`;
  firstId: bigint;
  parts: number;
  eachAmount: bigint;
  memo: string;
};

export type SettlementSummary = {
  totalCount: number;
  paidCount: number;
  openCount: number;
  cancelledCount: number;
  totalAmount: bigint;
};

export type SettlementClaimRow = {
  id: bigint;
  claim: Claim;
};

export function isValidTxHash(value: string): value is Hex {
  return isHex(value) && value.length === 66;
}

export function deriveClaimIds(firstId: bigint, parts: number): bigint[] {
  if (!Number.isInteger(parts) || parts < MIN_PARTS || parts > MAX_PARTS) {
    throw new Error("invalid_parts");
  }
  const ids: bigint[] = [];
  for (let i = 0; i < parts; i++) {
    ids.push(firstId + BigInt(i));
  }
  return ids;
}

export function settlementErrorMessage(code: SettlementErrorCode): string {
  switch (code) {
    case "invalid_url":
      return "This settlement link is not valid.";
    case "wrong_tx":
      return "This transaction did not create a ClaimLink settlement.";
    case "pending":
      return "This settlement is still being confirmed on Monad.";
    case "unavailable":
      return "We couldn’t load this settlement from Monad. Try again.";
    case "integrity":
      return "These claims could not be verified as one settlement.";
    case "reverted":
      return "This transaction did not create a ClaimLink settlement.";
    default:
      return "We couldn’t load this settlement from Monad. Try again.";
  }
}

/**
 * Decode exactly one EqualClaimsCreated event from a receipt,
 * verifying logs belong to the configured ClaimLink contract.
 */
export function decodeEqualClaimsBatchFromReceipt(
  receipt: TransactionReceipt,
  contractAddress: `0x${string}` = CLAIMLINK_ADDRESS
): SettlementBatchMeta {
  if (receipt.status === "reverted") {
    throw new Error("reverted");
  }

  const expected = getAddress(contractAddress);
  const batches: SettlementBatchMeta[] = [];

  for (const log of receipt.logs as Log[]) {
    if (!log.address) continue;
    try {
      if (getAddress(log.address) !== expected) continue;
    } catch {
      continue;
    }

    try {
      const decoded = decodeEventLog({
        abi: claimLinkAbi,
        data: log.data,
        topics: log.topics,
      });
      if (decoded.eventName !== "EqualClaimsCreated") continue;
      const args = decoded.args as {
        creditor: `0x${string}`;
        firstId: bigint;
        parts: number;
        eachAmount: bigint;
        memo: string;
      };
      const parts = Number(args.parts);
      if (!Number.isInteger(parts) || parts < MIN_PARTS || parts > MAX_PARTS) {
        throw new Error("integrity");
      }
      batches.push({
        creditor: getAddress(args.creditor) as `0x${string}`,
        firstId: args.firstId,
        parts,
        eachAmount: args.eachAmount,
        memo: args.memo ?? "",
      });
    } catch (e) {
      if (e instanceof Error && e.message === "integrity") throw e;
      // not our event
    }
  }

  if (batches.length !== 1) {
    throw new Error("wrong_tx");
  }

  return batches[0];
}

export function summarizeClaims(claims: Claim[]): SettlementSummary {
  let paidCount = 0;
  let openCount = 0;
  let cancelledCount = 0;
  let totalAmount = BigInt(0);

  for (const c of claims) {
    totalAmount += c.amount;
    if (c.status === 1) paidCount += 1;
    else if (c.status === 2) cancelledCount += 1;
    else openCount += 1;
  }

  return {
    totalCount: claims.length,
    paidCount,
    openCount,
    cancelledCount,
    totalAmount,
  };
}

/**
 * Verify loaded claims match the batch event metadata.
 * first claim may include remainder dust (> eachAmount).
 */
export function verifySettlementClaims(
  batch: SettlementBatchMeta,
  rows: SettlementClaimRow[]
): void {
  if (rows.length !== batch.parts) {
    throw new Error("integrity");
  }

  const creditor = getAddress(batch.creditor).toLowerCase();

  for (let i = 0; i < rows.length; i++) {
    const expectedId = batch.firstId + BigInt(i);
    const row = rows[i];
    if (row.id !== expectedId) throw new Error("integrity");
    if (row.claim.creditor === "0x0000000000000000000000000000000000000000") {
      throw new Error("integrity");
    }
    if (getAddress(row.claim.creditor).toLowerCase() !== creditor) {
      throw new Error("integrity");
    }
    if ((row.claim.memo ?? "") !== (batch.memo ?? "")) {
      // memo is free text onchain; require match for batch integrity
      throw new Error("integrity");
    }
    if (i === 0) {
      // first claim = each + remainder >= each
      if (row.claim.amount < batch.eachAmount) throw new Error("integrity");
    } else {
      if (row.claim.amount !== batch.eachAmount) throw new Error("integrity");
    }
  }
}

export function parseClaimFromResult(raw: unknown): Claim {
  if (Array.isArray(raw)) {
    return {
      creditor: raw[0] as `0x${string}`,
      amount: raw[1] as bigint,
      createdAt: raw[2] as bigint,
      paidAt: raw[3] as bigint,
      status: Number(raw[4]),
      payer: raw[5] as `0x${string}`,
      memo: String(raw[6] ?? ""),
    };
  }
  const r = raw as Claim;
  return {
    creditor: r.creditor,
    amount: r.amount,
    createdAt: r.createdAt,
    paidAt: r.paidAt,
    status: Number(r.status),
    payer: r.payer,
    memo: r.memo ?? "",
  };
}
