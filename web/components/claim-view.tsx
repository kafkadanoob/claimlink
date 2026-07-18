"use client";

import { useEffect, useMemo, useState } from "react";
import {
  useAccount,
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { zeroAddress } from "viem";
import {
  CLAIM_STATUS,
  claimLinkAbi,
  CLAIMLINK_ADDRESS,
  isContractConfigured,
  type Claim,
} from "@/lib/contracts";
import { EXPLORER_ADDRESS, EXPLORER_TX, monadTestnet } from "@/lib/chain";
import { formatTs, originUrl, shortAddress, weiToMon } from "@/lib/format";
import { friendlyTxError } from "@/lib/share";
import { StatusBadge } from "./status-badge";
import { SharePanel } from "./share-panel";
import { ConnectButton } from "./connect-button";
import { FaucetHint } from "./faucet-hint";

export function ClaimView({ id }: { id: string }) {
  const claimId = BigInt(id);
  const { address, isConnected, chainId } = useAccount();
  const [justPaid, setJustPaid] = useState(false);

  const { data, isLoading, isError, refetch } = useReadContract({
    address: CLAIMLINK_ADDRESS,
    abi: claimLinkAbi,
    functionName: "getClaim",
    args: [claimId],
    query: {
      enabled: isContractConfigured && !Number.isNaN(Number(id)),
      refetchInterval: 3_000,
    },
  });

  const claim = data as Claim | undefined;

  const { writeContract, data: txHash, isPending, reset, error: writeError } =
    useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  useEffect(() => {
    if (!isSuccess) return;
    void refetch();
    setJustPaid(true);
  }, [isSuccess, refetch]);

  const missing = !claim || !claim.creditor || claim.creditor === zeroAddress;
  const isCreditor =
    !!address &&
    !!claim &&
    claim.creditor.toLowerCase() === address.toLowerCase();
  const isOpen = claim?.status === 0;
  const isPaid = claim?.status === 1;
  const wrongNetwork = isConnected && chainId !== monadTestnet.id;

  const shareUrl = useMemo(() => originUrl(`/c/${id}`), [id]);

  function onPay() {
    if (!claim) return;
    reset();
    setJustPaid(false);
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

  if (!isContractConfigured) {
    return (
      <div className="card">
        <h2 className="card-title">Contract not configured</h2>
        <p className="card-sub">
          Deploy ClaimLink and set <code>NEXT_PUBLIC_CLAIMLINK_ADDRESS</code>.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return <div className="card">Loading claim…</div>;
  }

  if (isError || missing) {
    return (
      <div className="card">
        <h2 className="card-title">Claim not found</h2>
        <p className="card-sub">
          No claim #{id} on this contract. Check the link or that you&apos;re on
          Monad Testnet.
        </p>
      </div>
    );
  }

  return (
    <div className={`card receipt ${isPaid ? "receipt-paid" : ""}`}>
      <div className="receipt-top">
        <div>
          <p className="eyebrow">ClaimLink receipt · #{id}</p>
          <h1 className="amount">
            {weiToMon(claim.amount)} <span className="unit">MON</span>
          </h1>
          <p className="receipt-subline">
            {isOpen
              ? "Open — exact amount required"
              : isPaid
                ? "Settled on Monad"
                : "Cancelled"}
          </p>
        </div>
        <StatusBadge status={claim.status} />
      </div>

      <div className="receipt-divider" />

      <p className="memo-label">For</p>
      <p className="memo">&ldquo;{claim.memo || "No memo"}&rdquo;</p>

      <dl className="meta">
        <div>
          <dt>Owed to</dt>
          <dd>
            <a
              href={`${EXPLORER_ADDRESS}${claim.creditor}`}
              target="_blank"
              rel="noreferrer"
              className="link"
            >
              {shortAddress(claim.creditor)}
            </a>
            {isCreditor && <span className="you"> · you</span>}
          </dd>
        </div>
        <div>
          <dt>Opened</dt>
          <dd>{formatTs(claim.createdAt)}</dd>
        </div>
        {isPaid && (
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
          <dt>Network</dt>
          <dd>Monad Testnet</dd>
        </div>
      </dl>

      {isPaid && (
        <div className="paid-stamp" aria-hidden>
          PAID
        </div>
      )}

      {justPaid && isPaid && (
        <div className="paid-banner" role="status">
          Settled. Same link is the permanent receipt — screenshot it for the
          group chat.
        </div>
      )}

      <div className="mt-6 space-y-4">
        {isOpen && isCreditor && (
          <>
            <p className="hint">
              Send this to the person who owes you. They don&apos;t install an
              app — they open the link.
            </p>
            <SharePanel
              url={shareUrl}
              memo={claim.memo}
              amountWei={claim.amount}
            />
            <button
              type="button"
              className="btn btn-ghost w-full"
              disabled={isPending || isConfirming || wrongNetwork}
              onClick={onCancel}
            >
              {isPending || isConfirming
                ? "Cancelling…"
                : "Cancel (they paid cash / never mind)"}
            </button>
          </>
        )}

        {isOpen && !isCreditor && (
          <div className="pay-box">
            <p className="pay-exact">
              You will send exactly <strong>{weiToMon(claim.amount)} MON</strong>
            </p>
            {!isConnected ? (
              <div className="space-y-2">
                <p className="hint">Connect any EVM wallet on Monad Testnet.</p>
                <ConnectButton />
              </div>
            ) : wrongNetwork ? (
              <ConnectButton />
            ) : (
              <button
                type="button"
                className="btn btn-primary w-full btn-lg"
                disabled={isPending || isConfirming}
                onClick={onPay}
              >
                {isPending || isConfirming
                  ? "Confirm in wallet…"
                  : `Pay ${weiToMon(claim.amount)} MON now`}
              </button>
            )}
            <FaucetHint />
          </div>
        )}

        {isPaid && (
          <SharePanel
            url={shareUrl}
            memo={claim.memo}
            amountWei={claim.amount}
          />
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
          <p className="error">{friendlyTxError(writeError.message)}</p>
        )}

        {claim.status === 2 && (
          <p className="hint">Cancelled by the creditor. Nothing to pay.</p>
        )}
      </div>
    </div>
  );
}
