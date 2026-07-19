"use client";

import { useEffect, useMemo } from "react";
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
import { ClaimLine } from "./claim-line";

export function ClaimView({ id }: { id: string }) {
  const claimId = BigInt(id);
  const { address, isConnected, chainId } = useAccount();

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
  }, [isSuccess, refetch]);

  const missing = !claim || !claim.creditor || claim.creditor === zeroAddress;
  const isCreditor =
    !!address &&
    !!claim &&
    claim.creditor.toLowerCase() === address.toLowerCase();
  const isOpen = claim?.status === 0;
  const isPaid = claim?.status === 1;
  const wrongNetwork = isConnected && chainId !== monadTestnet.id;
  const busy = isPending || isConfirming;

  const shareUrl = useMemo(() => originUrl(`/c/${id}`), [id]);

  const justPaid = Boolean(isSuccess && claim?.status === 1);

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

  if (!isContractConfigured) {
    return (
      <div className="claim-slip receipt-shell">
        <div className="claim-slip__body">
          <h2 className="card-title">Contract not configured</h2>
          <p className="card-sub">
            Deploy ClaimLink and set <code>NEXT_PUBLIC_CLAIMLINK_ADDRESS</code>.
          </p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="claim-slip receipt-shell">
        <div className="claim-slip__body">
          <p className="hint">Loading claim…</p>
        </div>
      </div>
    );
  }

  if (isError || missing) {
    return (
      <div className="claim-slip receipt-shell">
        <div className="claim-slip__body">
          <h2 className="card-title">Claim not found</h2>
          <p className="card-sub">
            No claim #{id} on this contract. Check the link or that you&apos;re
            on Monad Testnet.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="receipt-stage">
      <div
        className={`claim-slip receipt-shell receipt-dup${isPaid ? " receipt-shell--paid" : ""}`}
      >
        <div className="claim-slip__notch" aria-hidden="true" />
        <div className="claim-slip__body">
          <div className="receipt-status-row">
            <StatusBadge status={claim.status} />
            <ClaimLine variant="receipt" paid={isPaid} />
          </div>

          <p className="eyebrow mono-id">Claim #{id}</p>
          <h1 className="amount-display">
            <span className="num">{weiToMon(claim.amount)}</span>
            <span className="unit">MON</span>
          </h1>
          <p className="receipt-subline">
            {isOpen
              ? "Open. Exact amount required."
              : isPaid
                ? "Settled on Monad"
                : "Cancelled"}
          </p>

          <div className="receipt-rule" aria-hidden="true" />

          <p className="memo-label">For</p>
          <p className="memo">
            {claim.memo || "No memo"}
          </p>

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
            <div>
              <dt>Status</dt>
              <dd>{CLAIM_STATUS[claim.status as 0 | 1 | 2] ?? claim.status}</dd>
            </div>
          </dl>

          {isPaid && (
            <div className="paid-stamp" aria-hidden="true">
              PAID
            </div>
          )}

          {justPaid && isPaid && (
            <div className="paid-banner" role="status">
              Settled. This link is the permanent receipt, so screenshot it for
              the group chat.
            </div>
          )}

          <div className="receipt-actions">
            {isOpen && isCreditor && (
              <>
                <p className="hint">
                  Send this to the person who owes you. They can open the link
                  without installing anything.
                </p>
                <SharePanel
                  url={shareUrl}
                  memo={claim.memo}
                  amountWei={claim.amount}
                />
                <button
                  type="button"
                  className="btn btn-ghost btn-block"
                  disabled={busy || wrongNetwork}
                  onClick={onCancel}
                >
                  {busy
                    ? isPending
                      ? "Confirm in wallet…"
                      : "Cancelling…"
                    : "Cancel (they paid cash / never mind)"}
                </button>
              </>
            )}

            {isOpen && !isCreditor && (
              <div className="pay-box">
                <p className="pay-exact">
                  You will send exactly{" "}
                  <strong>
                    {weiToMon(claim.amount)} MON
                  </strong>
                </p>
                {!isConnected ? (
                  <div className="stack-gap">
                    <p className="hint">
                      Connect any EVM wallet on Monad Testnet.
                    </p>
                    <ConnectButton />
                  </div>
                ) : wrongNetwork ? (
                  <ConnectButton />
                ) : (
                  <button
                    type="button"
                    className={`btn btn-primary btn-block btn-lg${busy ? " btn-loading" : ""}`}
                    disabled={busy}
                    onClick={onPay}
                  >
                    {busy
                      ? isPending
                        ? "Confirm in wallet…"
                        : "Settling…"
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
              <p className="error" role="alert">
                {friendlyTxError(writeError.message)}
              </p>
            )}

            {claim.status === 2 && (
              <p className="hint">Cancelled by the creditor. Nothing to pay.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
