"use client";

import { useState } from "react";
import { claimShareText, claimShareTextMon, qrImageUrl } from "@/lib/share";

type Props = {
  url: string;
  memo: string;
  amountWei?: bigint;
  amountMon?: string;
  compact?: boolean;
};

export function SharePanel({
  url,
  memo,
  amountWei,
  amountMon,
  compact,
}: Props) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const text =
    amountWei !== undefined
      ? claimShareText({ amountWei, memo, url })
      : claimShareTextMon({
          amountMon: amountMon || "?",
          memo,
          url,
        });

  async function copy(value: string, kind: "link" | "msg") {
    try {
      await navigator.clipboard.writeText(value);
      if (kind === "link") {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      } else {
        setCopiedMsg(true);
        setTimeout(() => setCopiedMsg(false), 2000);
      }
    } catch {
      window.prompt("Copy:", value);
    }
  }

  async function nativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title: "ClaimLink", text, url });
        return;
      } catch {
        // user cancelled or unsupported
      }
    }
    await copy(text, "msg");
  }

  return (
    <div
      className={
        compact ? "share-panel share-panel-compact" : "share-panel"
      }
    >
      {!compact && (
        <div className="share-qr-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrImageUrl(url, 148)}
            alt="QR code for claim link"
            width={148}
            height={148}
            className="share-qr"
          />
          <p className="hint center">Scan to open claim</p>
        </div>
      )}

      <div className="share-actions">
        <p className="share-url mono truncate" title={url}>
          {url}
        </p>
        <button
          type="button"
          className="btn btn-primary btn-block"
          onClick={() => copy(url, "link")}
        >
          {copiedLink ? "Link copied" : "Copy link"}
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-block"
          onClick={() => copy(text, "msg")}
        >
          {copiedMsg ? "Message copied" : "Copy chat message"}
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-block"
          onClick={nativeShare}
        >
          Share…
        </button>
        <p className="share-preview">{text}</p>
      </div>
    </div>
  );
}
