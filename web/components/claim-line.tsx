/** Decorative motif only — not interactive. */
export function ClaimLine({
  variant = "home",
  paid = false,
}: {
  variant?: "home" | "receipt";
  paid?: boolean;
}) {
  return (
    <div
      className={`claim-line claim-line--${variant}${paid ? " claim-line--paid" : ""}`}
      aria-hidden="true"
    >
      <span className="claim-line__node claim-line__node--start" />
      <span className="claim-line__stroke" />
      <span className="claim-line__node claim-line__node--end" />
      {paid && <span className="claim-line__resolve" />}
    </div>
  );
}
