import { ClaimView } from "@/components/claim-view";

export default async function ClaimPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!/^\d+$/.test(id) || id === "0") {
    return (
      <div className="card">
        <h2 className="card-title">Invalid claim</h2>
        <p className="card-sub">Claim ids are positive numbers.</p>
      </div>
    );
  }

  return <ClaimView id={id} />;
}
