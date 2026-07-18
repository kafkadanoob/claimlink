"use client";

import { useEffect, useMemo, useState } from "react";
import { useAccount, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import { decodeEventLog, formatEther } from "viem";
import { useRouter } from "next/navigation";
import {
  claimLinkAbi,
  CLAIMLINK_ADDRESS,
  isContractConfigured,
  PRESETS,
} from "@/lib/contracts";
import { monToWei, originUrl, rememberClaimIds } from "@/lib/format";
import { monadTestnet } from "@/lib/chain";
import { friendlyTxError } from "@/lib/share";
import { SharePanel } from "./share-panel";
import { FaucetHint } from "./faucet-hint";

export function CreateClaimForm() {
  const router = useRouter();
  const { address, isConnected, chainId } = useAccount();
  const [amount, setAmount] = useState("0.5");
  const [memo, setMemo] = useState("Uber from airport");
  const [splitMode, setSplitMode] = useState(false);
  const [parts, setParts] = useState(3);
  const [error, setError] = useState<string | null>(null);
  const [createdIds, setCreatedIds] = useState<string[]>([]);

  const { writeContract, data: hash, isPending, reset, error: writeError } =
    useWriteContract();
  const { data: receipt, isLoading: isConfirming, isSuccess } =
    useWaitForTransactionReceipt({ hash });

  useEffect(() => {
    if (!receipt || !isSuccess) return;
    const ids: string[] = [];
    for (const log of receipt.logs) {
      try {
        const decoded = decodeEventLog({
          abi: claimLinkAbi,
          data: log.data,
          topics: log.topics,
        });
        if (decoded.eventName === "ClaimCreated") {
          ids.push(String((decoded.args as { id: bigint }).id));
        }
      } catch {
        // not our event
      }
    }
    if (ids.length) {
      rememberClaimIds(ids);
      setCreatedIds(ids);
    }
  }, [receipt, isSuccess]);

  const wrongNetwork = isConnected && chainId !== monadTestnet.id;

  const perPersonPreview = useMemo(() => {
    try {
      const total = monToWei(amount);
      if (!splitMode || parts < 2) return null;
      const each = total / BigInt(parts);
      if (each === BigInt(0)) return null;
      const remainder = total - each * BigInt(parts);
      return {
        each: formatEther(each),
        first: formatEther(each + remainder),
        parts,
      };
    } catch {
      return null;
    }
  }, [amount, splitMode, parts]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreatedIds([]);
    reset();

    if (!isConnected || !address) {
      setError("Connect your wallet first.");
      return;
    }
    if (wrongNetwork) {
      setError("Switch to Monad Testnet.");
      return;
    }
    if (!isContractConfigured) {
      setError("Set NEXT_PUBLIC_CLAIMLINK_ADDRESS after deploy, then restart dev.");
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
      if (splitMode) {
        if (parts < 2 || parts > 8) {
          setError("Split between 2 and 8 people.");
          return;
        }
        writeContract({
          address: CLAIMLINK_ADDRESS,
          abi: claimLinkAbi,
          functionName: "createEqualClaims",
          args: [wei, parts, memo.trim()],
        });
      } else {
        writeContract({
          address: CLAIMLINK_ADDRESS,
          abi: claimLinkAbi,
          functionName: "createClaim",
          args: [wei, memo.trim()],
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid amount");
    }
  }

  return (
    <div className="card">
      <h2 className="card-title">I already paid. Bill them.</h2>
      <p className="card-sub">
        Not a group ledger. A pay link for money you fronted IRL — one friend, or
        one link each when you covered the table.
      </p>

      <div className="presets" role="group" aria-label="Quick presets">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            className="chip"
            onClick={() => {
              setAmount(p.amount);
              setMemo(p.memo);
              setSplitMode(p.label === "Dinner");
              if (p.label === "Dinner") setParts(3);
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="mt-5 space-y-4">
        <label className="field">
          <span>{splitMode ? "Total you fronted (MON)" : "Amount they owe (MON)"}</span>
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
          <span>What was it for?</span>
          <input
            className="input"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            placeholder="Uber from airport"
            maxLength={120}
            required
          />
          <span className="hint">{memo.length}/120 · shows on their receipt</span>
        </label>

        <label className="split-toggle">
          <input
            type="checkbox"
            checked={splitMode}
            onChange={(e) => setSplitMode(e.target.checked)}
          />
          <span>
            <strong>Equal split among friends</strong>
            <span className="hint block">
              Creates N separate 1:1 claims (not a shared pot). Each person gets
              their own link — they can pay in parallel on Monad.
            </span>
          </span>
        </label>

        {splitMode && (
          <label className="field">
            <span>How many people owe you?</span>
            <input
              className="input"
              type="number"
              min={2}
              max={8}
              value={parts}
              onChange={(e) => setParts(Number(e.target.value))}
            />
            {perPersonPreview && (
              <span className="hint">
                ~{perPersonPreview.each} MON each
                {perPersonPreview.first !== perPersonPreview.each
                  ? ` (first link gets dust remainder)`
                  : ""}{" "}
                · {parts} independent links
              </span>
            )}
          </label>
        )}

        {(error || writeError) && (
          <p className="error">
            {error || friendlyTxError(writeError?.message)}
          </p>
        )}

        {!isContractConfigured && (
          <p className="hint">
            Deploy the contract, set <code>NEXT_PUBLIC_CLAIMLINK_ADDRESS</code>,
            restart <code>npm run dev</code>.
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
                ? splitMode
                  ? "Creating links…"
                  : "Creating claim…"
                : splitMode
                  ? `Create ${parts} claim links`
                  : "Create claim link"}
        </button>
        <FaucetHint />
      </form>

      {createdIds.length > 0 && (
        <div className="success-panel mt-6">
          <p className="font-medium">
            {createdIds.length === 1
              ? `Claim #${createdIds[0]} is live — drop this in the chat.`
              : `${createdIds.length} claim links live — one per friend. They can all pay at once.`}
          </p>

          {createdIds.length === 1 ? (
            <div className="mt-4">
              <button
                type="button"
                className="link-btn mb-3"
                onClick={() => router.push(`/c/${createdIds[0]}`)}
              >
                Open claim #{createdIds[0]} →
              </button>
              <SharePanel
                url={originUrl(`/c/${createdIds[0]}`)}
                memo={memo}
                amountMon={amount}
              />
            </div>
          ) : (
            <ul className="created-list">
              {createdIds.map((id) => {
                const url = originUrl(`/c/${id}`);
                return (
                  <li key={id} className="created-item">
                    <div className="created-item-head">
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => router.push(`/c/${id}`)}
                      >
                        Claim #{id}
                      </button>
                      <span className="hint mono truncate">{url}</span>
                    </div>
                    <SharePanel
                      url={url}
                      memo={memo}
                      amountMon={amount}
                      compact
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
