import { ClaimView } from "@/components/claim-view";

export default async function ClaimPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!/^\d+$/.test(id) || id === "0") {
    return (
      <div className="claim-slip receipt-shell">
        <div className="claim-slip__body">
          <h2 className="card-title">Invalid claim</h2>
          <p className="card-sub">Claim ids are positive numbers.</p>
        </div>
      </div>
    );
  }

  return <ClaimView id={id} />;
}
