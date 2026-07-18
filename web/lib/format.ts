import { formatEther, parseEther } from "viem";

export function monToWei(mon: string): bigint {
  const trimmed = mon.trim();
  if (!trimmed || Number.isNaN(Number(trimmed))) {
    throw new Error("Enter a valid amount");
  }
  return parseEther(trimmed);
}

export function weiToMon(wei: bigint, digits = 4): string {
  const full = formatEther(wei);
  const [whole, frac = ""] = full.split(".");
  if (digits === 0) return whole;
  const clipped = frac.slice(0, digits).replace(/0+$/, "");
  return clipped ? `${whole}.${clipped}` : whole;
}

export function shortAddress(addr: string, size = 4): string {
  if (!addr || addr.length < 10) return addr;
  return `${addr.slice(0, 2 + size)}…${addr.slice(-size)}`;
}

export function formatTs(seconds: bigint | number): string {
  const n = typeof seconds === "bigint" ? Number(seconds) : seconds;
  if (!n) return "—";
  return new Date(n * 1000).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

const STORAGE_KEY = "claimlink:createdIds";

export function rememberClaimId(id: string | number | bigint) {
  if (typeof window === "undefined") return;
  const s = String(id);
  const existing = loadRememberedClaimIds();
  if (!existing.includes(s)) {
    existing.unshift(s);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing.slice(0, 50)));
  }
}

export function loadRememberedClaimIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}
