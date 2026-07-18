"use client";

import { useEffect, useState } from "react";
import { useAccount, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import { decodeEventLog } from "viem";
import { useRouter } from "next/navigation";
import { claimLinkAbi, CLAIMLINK_ADDRESS } from "@/lib/contracts";
import { monToWei, rememberClaimId } from "@/lib/format";
import { monadTestnet } from "@/lib/chain";
import { CopyLinkButton } from "./copy-link-button";

export function CreateClaimForm() {
  const router = useRouter();
  const { address, isConnected, chainId } = useAccount();
  const [amount, setAmount] = useState("0.5");
  const [memo, setMemo] = useState("Uber from airport");
  const [error, setError] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);

  const { writeContract, data: hash, isPending, reset } = useWriteContract();
  const { data: receipt, isLoading: isConfirming, isSuccess } =
    useWaitForTransactionReceipt({ hash });

  useEffect(() => {
    if (!receipt || !isSuccess) return;
    for (const log of receipt.logs) {
      try {
        const decoded = decodeEventLog({
          abi: claimLinkAbi,
          data: log.data,
          topics: log.topics,
        });
        if (decoded.eventName === "ClaimCreated") {
          const id = String((decoded.args as { id: bigint }).id);
          rememberClaimId(id);
          setCreatedId(id);
          break;
        }
      } catch {
        // not our event
      }
    }
  }, [receipt, isSuccess]);

  const wrongNetwork = isConnected && chainId !== monadTestnet.id;
  const notConfigured =
    !CLAIMLINK_ADDRESS ||
    CLAIMLINK_ADDRESS === "0x0000000000000000000000000000000000000000";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreatedId(null);
    reset();

    if (!isConnected || !address) {
      setError("Connect your wallet first.");
      return;
    }
    if (wrongNetwork) {
      setError("Switch to Monad Testnet.");
      return;
    }
    if (notConfigured) {
      setError("Set NEXT_PUBLIC_CLAIMLINK_ADDRESS in web/.env.local after deploy.");
      return;
    }
    if (memo.trim().length === 0) {
      setError("Add a short memo so they know what this is for.");
      return;
    }
    if (memo.trim().length > 120) {
      setError("Memo max 120 characters.");
      return;
    }

    try {
      const wei = monToWei(amount);
      writeContract({
        address: CLAIMLINK_ADDRESS,
        abi: claimLinkAbi,
        functionName: "createClaim",
        args: [wei, memo.trim()],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid amount");
    }
  }

  const claimUrl =
    typeof window !== "undefined" && createdId
      ? `${window.location.origin}/c/${createdId}`
      : createdId
        ? `/c/${createdId}`
        : null;

  return (
    <div className="card">
      <h2 className="card-title">New claim</h2>
      <p className="card-sub">
        You already fronted the cash. Create a pay link your friend can open in any chat.
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <label className="field">
          <span>Amount (MON)</span>
          <input
            className="input"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.5"
            required
          />
        </label>

        <label className="field">
          <span>Memo</span>
          <input
            className="input"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            placeholder="Uber from airport"
            maxLength={120}
            required
          />
          <span className="hint">{memo.length}/120</span>
        </label>

        {error && <p className="error">{error}</p>}
        {notConfigured && (
          <p className="hint">
            Contract not configured yet. Deploy then set{" "}
            <code>NEXT_PUBLIC_CLAIMLINK_ADDRESS</code>.
          </p>
        )}

        <button
          type="submit"
          className="btn btn-primary w-full"
          disabled={isPending || isConfirming || !isConnected || wrongNetwork}
        >
          {!isConnected
            ? "Connect wallet to create"
            : wrongNetwork
              ? "Switch to Monad Testnet"
              : isPending || isConfirming
                ? "Creating claim…"
                : "Create claim"}
        </button>
      </form>

      {createdId && claimUrl && (
        <div className="success-panel mt-6">
          <p className="font-medium">Claim #{createdId} is live</p>
          <p className="mt-1 break-all font-mono text-sm text-[var(--ink-muted)]">
            {claimUrl}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <CopyLinkButton url={claimUrl} />
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => router.push(`/c/${createdId}`)}
            >
              Open claim
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
