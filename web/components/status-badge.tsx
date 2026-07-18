import { CLAIM_STATUS, type ClaimStatusKey } from "@/lib/contracts";

export function StatusBadge({ status }: { status: number }) {
  const label = CLAIM_STATUS[status as ClaimStatusKey] ?? "Unknown";
  const tone =
    status === 0
      ? "open"
      : status === 1
        ? "paid"
        : status === 2
          ? "cancelled"
          : "open";

  return (
    <span className={`badge badge-${tone}`}>
      <span className="badge-mark" aria-hidden="true" />
      <span className="badge-text">{label}</span>
    </span>
  );
}
