import { weiToMon } from "./format";

export function claimShareText(opts: {
  amountWei: bigint;
  memo: string;
  url: string;
}): string {
  const mon = weiToMon(opts.amountWei);
  const memo = opts.memo?.trim() || "what I fronted";
  return `I fronted ${mon} MON for ${memo}. Pay your share here (Monad): ${opts.url}`;
}

export function claimShareTextMon(opts: {
  amountMon: string;
  memo: string;
  url: string;
}): string {
  const memo = opts.memo?.trim() || "what I fronted";
  return `I fronted ${opts.amountMon} MON for ${memo}. Pay your share here (Monad): ${opts.url}`;
}

export function qrImageUrl(data: string, size = 160): string {
  const encoded = encodeURIComponent(data);
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=8&data=${encoded}`;
}

export function friendlyTxError(message: string | undefined): string {
  if (!message) return "Transaction failed";
  const m = message.toLowerCase();
  if (m.includes("user rejected") || m.includes("user denied")) {
    return "You rejected the transaction in your wallet.";
  }
  if (m.includes("badvalue") || m.includes("bad value")) {
    return "Wrong amount — this claim needs the exact MON shown.";
  }
  if (m.includes("notopen") || m.includes("not open")) {
    return "This claim is no longer open (already paid or cancelled).";
  }
  if (m.includes("insufficient funds")) {
    return "Not enough MON for amount + gas. Grab testnet MON from the faucet.";
  }
  if (m.includes("network") || m.includes("chain")) {
    return "Wrong network. Switch to Monad Testnet.";
  }
  return message.length > 160 ? `${message.slice(0, 160)}…` : message;
}
