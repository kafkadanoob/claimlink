"use client";

import { useEffect, useMemo } from "react";
import {
  useAccount,
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { zeroAddress } from "viem";
import { CLAIM_STATUS, claimLinkAbi, CLAIMLINK_ADDRESS, type Claim } from "@/lib/contracts";
import { EXPLORER_ADDRESS, EXPLORER_TX, monadTestnet } from "@/lib/chain";
import { formatTs, shortAddress, weiToMon } from "@/lib/format";
import { StatusBadge } from "./status-badge";
import { CopyLinkButton } from "./copy-link-button";
import { ConnectButton } from "./connect-button";

export function ClaimView({ id }: { id: string }) {
  const claimId = BigInt(id);
  const { address, isConnected, chainId } = useAccount();

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useReadContract({
    address: CLAIMLINK_ADDRESS,
    abi: claimLinkAbi,
    functionName: "getClaim",
    args: [claimId],
    query: {
      enabled:
        CLAIMLINK_ADDRESS !== "0x0000000000000000000000000000000000000000" &&
        !Number.isNaN(Number(id)),
      refetchInterval: 4_000,
    },
  });

  const claim = data as Claim | undefined;

  const { writeContract, data: txHash, isPending, reset, error: writeError } =
    useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  useEffect(() => {
    if (isSuccess) void refetch();
  }, [isSuccess, refetch]);

  const missing =
    !claim ||
    !claim.creditor ||
    claim.creditor === zeroAddress;

  const isCreditor =
    !!address &&
    !!claim &&
    claim.creditor.toLowerCase() === address.toLowerCase();

  const isOpen = claim?.status === 0;
  const wrongNetwork = isConnected && chainId !== monadTestnet.id;

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return `/c/${id}`;
    return `${window.location.origin}/c/${id}`;
  }, [id]);

  function onPay() {
    if (!claim) return;
    reset();
    writeContract({
      address: CLAIMLINK_ADDRESS,
      abi: claimLinkAbi,
      functionName: "pay",
      args: [claimId],
      value: claim.amount,
    });
  }

  function onCancel() {
    reset();
    writeContract({
      address: CLAIMLINK_ADDRESS,
      abi: claimLinkAbi,
      functionName: "cancel",
      args: [claimId],
    });
  }

  if (isLoading) {
    return <div className="card">Loading claim…</div>;
  }

  if (isError || missing) {
    return (
      <div className="card">
        <h2 className="card-title">Claim not found</h2>
        <p className="card-sub">
          No claim with id {id} on this contract. Check the link or network.
        </p>
      </div>
    );
  }

  return (
    <div className="card receipt">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Claim #{id}</p>
          <h1 className="amount">
            {weiToMon(claim.amount)} <span className="unit">MON</span>
          </h1>
        </div>
        <StatusBadge status={claim.status} />
      </div>

      <p className="memo">&ldquo;{claim.memo || "No memo"}&rdquo;</p>

      <dl className="meta">
        <div>
          <dt>Creditor</dt>
          <dd>
            <a
              href={`${EXPLORER_ADDRESS}${claim.creditor}`}
              target="_blank"
              rel="noreferrer"
              className="link"
            >
              {shortAddress(claim.creditor)}
            </a>
            {isCreditor && <span className="you"> (you)</span>}
          </dd>
        </div>
        <div>
          <dt>Created</dt>
          <dd>{formatTs(claim.createdAt)}</dd>
        </div>
        {claim.status === 1 && (
          <>
            <div>
              <dt>Paid by</dt>
              <dd>
                <a
                  href={`${EXPLORER_ADDRESS}${claim.payer}`}
                  target="_blank"
                  rel="noreferrer"
                  className="link"
                >
                  {shortAddress(claim.payer)}
                </a>
              </dd>
            </div>
            <div>
              <dt>Paid at</dt>
              <dd>{formatTs(claim.paidAt)}</dd>
            </div>
          </>
        )}
        <div>
          <dt>Status</dt>
          <dd>{CLAIM_STATUS[claim.status as 0 | 1 | 2] ?? claim.status}</dd>
        </div>
      </dl>

      {claim.status === 1 && (
        <div className="paid-stamp" aria-hidden>
          PAID
        </div>
      )}

      <div className="mt-6 space-y-3">
        {isOpen && isCreditor && (
          <>
            <CopyLinkButton url={shareUrl} />
            <button
              type="button"
              className="btn btn-ghost w-full"
              disabled={isPending || isConfirming || wrongNetwork}
              onClick={onCancel}
            >
              {isPending || isConfirming ? "Cancelling…" : "Cancel claim"}
            </button>
          </>
        )}

        {isOpen && !isCreditor && (
          <>
            {!isConnected ? (
              <div className="space-y-2">
                <p className="hint">Connect a wallet to pay this claim.</p>
                <ConnectButton />
              </div>
            ) : wrongNetwork ? (
              <ConnectButton />
            ) : (
              <button
                type="button"
                className="btn btn-primary w-full"
                disabled={isPending || isConfirming}
                onClick={onPay}
              >
                {isPending || isConfirming
                  ? "Paying…"
                  : `Pay ${weiToMon(claim.amount)} MON`}
              </button>
            )}
          </>
        )}

        {txHash && (
          <p className="hint">
            Tx:{" "}
            <a
              className="link"
              href={`${EXPLORER_TX}${txHash}`}
              target="_blank"
              rel="noreferrer"
            >
              {shortAddress(txHash, 6)}
            </a>
          </p>
        )}

        {writeError && (
          <p className="error">
            {writeError.message?.slice(0, 180) || "Transaction failed"}
          </p>
        )}

        {!isOpen && claim.status === 2 && (
          <p className="hint">This claim was cancelled by the creditor.</p>
        )}
      </div>
    </div>
  );
}
