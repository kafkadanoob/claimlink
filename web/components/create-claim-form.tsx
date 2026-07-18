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
import { StatusBadge } from "./status-badge";

const EMPTY_CLAIM_IDS: string[] = [];

export function CreateClaimForm() {
  const router = useRouter();
  const { address, isConnected, chainId } = useAccount();
  const [amount, setAmount] = useState("0.5");
  const [memo, setMemo] = useState("Uber from airport");
  const [splitMode, setSplitMode] = useState(false);
  const [parts, setParts] = useState(3);
  const [error, setError] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string | null>("Uber");

  const { writeContract, data: hash, isPending, reset, error: writeError } =
    useWriteContract();
  const { data: receipt, isLoading: isConfirming, isSuccess } =
    useWaitForTransactionReceipt({ hash });

  const createdIds = useMemo(() => {
    if (!hash || !receipt || !isSuccess) return EMPTY_CLAIM_IDS;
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
    return ids;
  }, [hash, receipt, isSuccess]);

  useEffect(() => {
    if (createdIds.length) rememberClaimIds(createdIds);
  }, [createdIds]);

  const wrongNetwork = isConnected && chainId !== monadTestnet.id;
  const busy = isPending || isConfirming;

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
    reset();

    if (!isConnected || !address) {
      setError("Connect your wallet first.");
      return;
    }
    if (wrongNetwork) {
      setError("Switch to Monad Testnet, then try again.");
      return;
    }
    if (!isContractConfigured) {
      setError(
        "Contract address missing. Set NEXT_PUBLIC_CLAIMLINK_ADDRESS and restart dev."
      );
      return;
    }
    if (memo.trim().length === 0) {
      setError("Add what you covered so they recognize the claim.");
      return;
    }
    if (memo.trim().length > 120) {
      setError("Keep the memo to 120 characters or fewer.");
      return;
    }

    try {
      const wei = monToWei(amount);
      if (splitMode) {
        if (parts < 2 || parts > 8) {
          setError("Choose between 2 and 8 separate claim links.");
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
      setError(err instanceof Error ? err.message : "Enter a valid amount.");
    }
  }

  const loadingLabel = isPending
    ? "Confirm in wallet…"
    : isConfirming
      ? splitMode
        ? "Creating links…"
        : "Creating claim…"
      : null;

  return (
    <div className="claim-slip">
      <div className="claim-slip__notch" aria-hidden="true" />
      <div className="claim-slip__body">
        <header className="claim-slip__head">
          <p className="claim-slip__kicker">New claim slip</p>
          <p className="claim-slip__lede">
            Exact share · shareable link · permanent receipt
          </p>
        </header>

        <div className="presets" role="group" aria-label="Quick presets">
          {PRESETS.map((p) => {
            const selected = activePreset === p.label;
            return (
              <button
                key={p.label}
                type="button"
                className={`chip${selected ? " chip--selected" : ""}`}
                aria-pressed={selected}
                onClick={() => {
                  setAmount(p.amount);
                  setMemo(p.memo);
                  setActivePreset(p.label);
                  setSplitMode(p.label === "Dinner");
                  if (p.label === "Dinner") setParts(3);
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={onSubmit} className="claim-form" noValidate>
          <label className="field">
            <span className="field-label">
              {splitMode ? "Total you fronted" : "Amount"}
            </span>
            <div className="amount-row">
              <input
                className="input input-amount"
                inputMode="decimal"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setActivePreset(null);
                }}
                placeholder="0.5"
                required
                aria-describedby="amount-unit"
              />
              <span id="amount-unit" className="amount-unit">
                MON
              </span>
            </div>
          </label>

          <label className="field">
            <span className="field-label">What did you cover?</span>
            <input
              className="input"
              value={memo}
              onChange={(e) => {
                setMemo(e.target.value);
                setActivePreset(null);
              }}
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
              <strong>Create separate claims</strong>
              <span className="hint block">
                One link per person. Nobody pays into a shared pot.
              </span>
            </span>
          </label>

          {splitMode && (
            <label className="field">
              <span className="field-label">How many people owe you?</span>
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
                    ? " (first link gets dust remainder)"
                    : ""}{" "}
                  · {parts} independent links
                </span>
              )}
            </label>
          )}

          {(error || writeError) && (
            <p className="error" role="alert">
              {error || friendlyTxError(writeError?.message)}
            </p>
          )}

          {!isContractConfigured && (
            <p className="hint">
              Deploy the contract, set <code>NEXT_PUBLIC_CLAIMLINK_ADDRESS</code>
              , restart <code>npm run dev</code>.
            </p>
          )}

          <button
            type="submit"
            className={`btn btn-primary btn-block${busy ? " btn-loading" : ""}`}
            disabled={busy || !isConnected || wrongNetwork}
          >
            {!isConnected
              ? "Connect wallet to create"
              : wrongNetwork
                ? "Switch to Monad Testnet"
                : loadingLabel
                  ? loadingLabel
                  : splitMode
                    ? `Create ${parts} claim links`
                    : "Create claim link"}
          </button>
          <FaucetHint />
        </form>

        {createdIds.length > 0 && (
          <div className="success-stack" role="status">
            {createdIds.length === 1 ? (
              <>
                <p className="success-title">
                  Claim #{createdIds[0]} is live — drop this in the chat.
                </p>
                <div className="success-slip">
                  <div className="success-slip__meta">
                    <StatusBadge status={0} />
                    <span className="mono-id">#{createdIds[0]}</span>
                  </div>
                  <p className="success-amount">
                    <span className="num">{amount}</span>{" "}
                    <span className="unit">MON</span>
                  </p>
                  <p className="success-memo">For: {memo}</p>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => router.push(`/c/${createdIds[0]}`)}
                  >
                    Open claim →
                  </button>
                  <SharePanel
                    url={originUrl(`/c/${createdIds[0]}`)}
                    memo={memo}
                    amountMon={amount}
                  />
                </div>
              </>
            ) : (
              <>
                <p className="success-title">Your claims are ready.</p>
                <p className="success-sub">
                  Each person has a separate link. Keep the settlement board to
                  see who has paid.
                </p>
                {hash && (
                  <div className="success-board-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => router.push(`/settlement/${hash}`)}
                    >
                      Open settlement board
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={async () => {
                        const boardUrl = originUrl(`/settlement/${hash}`);
                        try {
                          await navigator.clipboard.writeText(boardUrl);
                        } catch {
                          window.prompt("Copy board link:", boardUrl);
                        }
                      }}
                    >
                      Copy board link
                    </button>
                  </div>
                )}
                <ul className="created-list">
                  {createdIds.map((id, index) => {
                    const url = originUrl(`/c/${id}`);
                    const individualMon =
                      perPersonPreview == null
                        ? amount
                        : index === 0
                          ? perPersonPreview.first
                          : perPersonPreview.each;
                    return (
                      <li key={id} className="created-item">
                        <div className="created-item-head">
                          <div className="created-item-title">
                            <StatusBadge status={0} />
                            <button
                              type="button"
                              className="link-btn"
                              onClick={() => router.push(`/c/${id}`)}
                            >
                              Claim #{id}
                            </button>
                          </div>
                          <span className="hint mono truncate">{url}</span>
                        </div>
                        <SharePanel
                          url={url}
                          memo={memo}
                          amountMon={individualMon}
                          compact
                        />
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
