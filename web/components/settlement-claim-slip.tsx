"use client";

import Link from "next/link";
import { useState } from "react";
import { StatusBadge } from "./status-badge";
import { formatTs, originUrl, shortAddress, weiToMon } from "@/lib/format";
import { claimShareText } from "@/lib/share";
import type { SettlementClaimRow } from "@/lib/settlement";

export function SettlementClaimSlip({
  row,
  showDustHint,
}: {
  row: SettlementClaimRow;
  showDustHint?: boolean;
}) {
  const { id, claim } = row;
  const url = originUrl(`/c/${id}`);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const isOpen = claim.status === 0;
  const isPaid = claim.status === 1;

  async function copy(text: string, kind: "link" | "msg") {
    try {
      await navigator.clipboard.writeText(text);
      if (kind === "link") {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      } else {
        setCopiedMsg(true);
        setTimeout(() => setCopiedMsg(false), 2000);
      }
    } catch {
      window.prompt("Copy:", text);
    }
  }

  const chatMsg = claimShareText({
    amountWei: claim.amount,
    memo: claim.memo,
    url,
  });

  return (
    <article className="settlement-slip claim-slip">
      <div className="claim-slip__body settlement-slip__body">
        <div className="settlement-slip__top">
          <div className="settlement-slip__ids">
            <span className="mono-id">Claim #{id.toString()}</span>
            <StatusBadge status={claim.status} />
          </div>
          <p className="settlement-slip__amount">
            <span className="num">{weiToMon(claim.amount)}</span>{" "}
            <span className="unit">MON</span>
          </p>
          {showDustHint && (
            <p className="hint">Includes remainder dust from the equal split.</p>
          )}
        </div>

        {claim.memo ? (
          <p className="settlement-slip__memo truncate" title={claim.memo}>
            {claim.memo}
          </p>
        ) : null}

        <dl className="settlement-slip__meta">
          <div>
            <dt>Creditor</dt>
            <dd>
              <span title={claim.creditor} aria-label={claim.creditor}>
                {shortAddress(claim.creditor)}
              </span>
            </dd>
          </div>
          {isPaid && (
            <>
              <div>
                <dt>Paid by</dt>
                <dd>
                  <span title={claim.payer} aria-label={claim.payer}>
                    {shortAddress(claim.payer)}
                  </span>
                </dd>
              </div>
              <div>
                <dt>Paid at</dt>
                <dd>{formatTs(claim.paidAt)}</dd>
              </div>
            </>
          )}
        </dl>

        <div className="settlement-slip__actions">
          {isOpen && (
            <>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => copy(url, "link")}
              >
                {copiedLink ? "Link copied" : "Copy claim link"}
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => copy(chatMsg, "msg")}
              >
                {copiedMsg ? "Message copied" : "Copy message"}
              </button>
              <Link href={`/c/${id}`} className="btn btn-ghost btn-sm">
                Open claim
              </Link>
            </>
          )}
          {isPaid && (
            <>
              <Link href={`/c/${id}`} className="btn btn-primary btn-sm">
                View receipt
              </Link>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => copy(url, "link")}
              >
                {copiedLink ? "Link copied" : "Copy receipt link"}
              </button>
            </>
          )}
          {claim.status === 2 && (
            <Link href={`/c/${id}`} className="btn btn-ghost btn-sm">
              View claim
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
