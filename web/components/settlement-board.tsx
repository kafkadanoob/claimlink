"use client";

import { useState } from "react";
import { useSettlementFromTx } from "@/hooks/use-settlement-from-tx";
import { SettlementSummaryPanel } from "./settlement-summary";
import { SettlementClaimSlip } from "./settlement-claim-slip";
import { SettlementBoardError } from "./settlement-board-error";
import { originUrl } from "@/lib/format";

export function SettlementBoard({ txHash }: { txHash: string }) {
  const board = useSettlementFromTx(txHash);
  const [copiedBoard, setCopiedBoard] = useState(false);
  const boardUrl = originUrl(`/settlement/${txHash}`);

  async function copyBoard() {
    try {
      await navigator.clipboard.writeText(boardUrl);
      setCopiedBoard(true);
      setTimeout(() => setCopiedBoard(false), 2000);
    } catch {
      window.prompt("Copy:", boardUrl);
    }
  }

  if (board.status === "loading" || board.status === "idle") {
    return (
      <div className="settlement-page">
        <header className="settlement-header">
          <p className="context-label">ClaimLink · Settlement board</p>
          <h1 className="settlement-h1">Fronted once. Settling separately.</h1>
        </header>
        <div className="settlement-skeleton" aria-busy="true" aria-live="polite">
          <div className="settlement-skeleton__card" />
          <div className="settlement-skeleton__card" />
          <div className="settlement-skeleton__card" />
        </div>
        <p className="hint">Loading settlement from Monad…</p>
      </div>
    );
  }

  if (board.status === "error") {
    const retryable =
      board.errorCode === "unavailable" || board.errorCode === "pending";
    return (
      <div className="settlement-page">
        <SettlementBoardError
          message={board.errorMessage ?? "We couldn’t load this settlement."}
          onRetry={retryable ? board.refresh : undefined}
        />
      </div>
    );
  }

  const { batch, rows, summary } = board;
  if (!batch || !rows || !summary) {
    return (
      <SettlementBoardError message="We couldn’t load this settlement from Monad. Try again." />
    );
  }

  const updatedLabel =
    board.updatedAt != null
      ? board.isRefreshing
        ? "Updating…"
        : "Updated just now"
      : "";

  return (
    <div className="settlement-page">
      <header className="settlement-header">
        <p className="context-label">ClaimLink · Settlement board</p>
        <h1 className="settlement-h1">Fronted once. Settling separately.</h1>
        <p className="settlement-support">
          Each person gets their own claim. Payments go directly to you. They
          never go into a shared pot.
        </p>
        <div className="settlement-header__actions">
          <button type="button" className="btn btn-primary" onClick={copyBoard}>
            {copiedBoard ? "Board link copied" : "Copy board link"}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={board.refresh}
            disabled={board.isRefreshing}
          >
            {board.isRefreshing ? "Refreshing…" : "Refresh"}
          </button>
          {updatedLabel && (
            <span className="hint" aria-live="polite">
              {updatedLabel}
            </span>
          )}
        </div>
      </header>

      <SettlementSummaryPanel
        memo={batch.memo}
        summary={summary}
        networkLabel="Monad Testnet"
      />

      <div className="settlement-line" aria-hidden="true">
        {rows.map((row) => (
          <span
            key={row.id.toString()}
            className={`settlement-line__node settlement-line__node--${
              row.claim.status === 1
                ? "paid"
                : row.claim.status === 2
                  ? "cancelled"
                  : "open"
            }`}
          />
        ))}
      </div>

      <div className="settlement-grid">
        {rows.map((row, i) => (
          <SettlementClaimSlip
            key={row.id.toString()}
            row={row}
            showDustHint={
              i === 0 && row.claim.amount > batch.eachAmount
            }
          />
        ))}
      </div>
    </div>
  );
}
