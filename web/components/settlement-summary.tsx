import { weiToMon } from "@/lib/format";
import type { SettlementSummary } from "@/lib/settlement";

export function SettlementSummaryPanel({
  memo,
  summary,
  networkLabel,
}: {
  memo: string;
  summary: SettlementSummary;
  networkLabel: string;
}) {
  return (
    <section className="settlement-summary claim-slip" aria-labelledby="settlement-summary-title">
      <div className="claim-slip__notch" aria-hidden="true" />
      <div className="claim-slip__body">
        <p className="context-label">{networkLabel}</p>
        <h2 id="settlement-summary-title" className="settlement-summary__title">
          Originally split into {summary.totalCount} separate claims
        </h2>
        <p className="settlement-summary__for">
          For: <span>{memo || "—"}</span>
        </p>
        <p className="settlement-summary__progress" aria-live="polite">
          <strong>
            {summary.paidCount} of {summary.totalCount} settled
          </strong>
        </p>
        <dl className="settlement-summary__stats">
          <div>
            <dt>Open</dt>
            <dd className="num">{summary.openCount}</dd>
          </div>
          <div>
            <dt>Paid</dt>
            <dd className="num">{summary.paidCount}</dd>
          </div>
          <div>
            <dt>Cancelled</dt>
            <dd className="num">{summary.cancelledCount}</dd>
          </div>
          <div>
            <dt>Total across claims</dt>
            <dd className="num">
              {weiToMon(summary.totalAmount)} <span className="unit">MON</span>
            </dd>
          </div>
        </dl>
        <p className="hint settlement-summary__note">
          Each claim is paid directly to you. It never goes into a shared pot.
        </p>
      </div>
    </section>
  );
}
