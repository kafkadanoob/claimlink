"use client";

import { useState } from "react";

export function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      className="btn btn-primary w-full sm:w-auto"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          // fallback: select-friendly prompt
          window.prompt("Copy this link:", url);
        }
      }}
    >
      {copied ? "Copied" : "Copy claim link"}
    </button>
  );
}
