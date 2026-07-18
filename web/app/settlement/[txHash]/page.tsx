import { SettlementBoard } from "@/components/settlement-board";

export default async function SettlementPage({
  params,
}: {
  params: Promise<{ txHash: string }>;
}) {
  const { txHash } = await params;
  const hash = decodeURIComponent(txHash);

  return <SettlementBoard txHash={hash} />;
}
