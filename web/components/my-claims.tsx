"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAccount, useReadContract, useReadContracts } from "wagmi";
import { zeroAddress } from "viem";
import {
  claimLinkAbi,
  CLAIMLINK_ADDRESS,
  isContractConfigured,
  type Claim,
} from "@/lib/contracts";
import {
  loadRememberedClaimIds,
  shortAddress,
  weiToMon,
} from "@/lib/format";
import { StatusBadge } from "./status-badge";
import { ConnectButton } from "./connect-button";

const SCAN_WINDOW = 40;

export function MyClaims() {
  const { address, isConnected } = useAccount();
  const [localIds, setLocalIds] = useState<string[]>([]);

  useEffect(() => {
    setLocalIds(loadRememberedClaimIds());
  }, []);

  const { data: claimCount } = useReadContract({
    address: CLAIMLINK_ADDRESS,
    abi: claimLinkAbi,
    functionName: "claimCount",
    query: { enabled: isContractConfigured && isConnected },
  });

  const scanIds = useMemo(() => {
    const count = claimCount ? Number(claimCount) : 0;
    if (!count) return [] as string[];
    const start = Math.max(1, count - SCAN_WINDOW + 1);
    const ids: string[] = [];
    for (let i = count; i >= start; i--) ids.push(String(i));
    return ids;
  }, [claimCount]);

  // Prefer onchain recent scan; merge local remembered ids
  const ids = useMemo(() => {
    const set = new Set<string>([...scanIds, ...localIds]);
    return Array.from(set).sort((a, b) => Number(b) - Number(a));
  }, [scanIds, localIds]);

  const contracts = ids.map((id) => ({
    address: CLAIMLINK_ADDRESS,
    abi: claimLinkAbi,
    functionName: "getClaim" as const,
    args: [BigInt(id)] as const,
  }));

  const { data, isLoading } = useReadContracts({
    contracts,
    query: {
      enabled: isContractConfigured && isConnected && ids.length > 0,
    },
  });

  if (!isConnected) {
    return (
      <div className="card">
        <h2 className="card-title">My claims</h2>
        <p className="card-sub mb-4">
          Connect to see claims you created (onchain scan + this device).
        </p>
        <ConnectButton />
      </div>
    );
  }

  if (!isContractConfigured) {
    return (
      <div className="card">
        <h2 className="card-title">My claims</h2>
        <p className="card-sub">Configure the contract address first.</p>
      </div>
    );
  }

  const rows =
    data
      ?.map((result, i) => {
        const claim = result.result as Claim | undefined;
        if (!claim || claim.creditor === zeroAddress) return null;
        if (claim.creditor.toLowerCase() !== address!.toLowerCase()) {
          return null;
        }
        return { id: ids[i], claim };
      })
      .filter(Boolean) ?? [];

  return (
    <div className="card">
      <h2 className="card-title">My claims</h2>
      <p className="card-sub">
        For {shortAddress(address!)}. Recent claims are loaded from the chain
        (last {SCAN_WINDOW}); this browser also remembers what you create here.
      </p>

      {isLoading && <p className="mt-4 hint">Loading…</p>}

      {!isLoading && rows.length === 0 && (
        <p className="mt-6 hint">
          No claims yet.{" "}
          <Link href="/" className="link">
            Create one after you front cash
          </Link>
          .
        </p>
      )}

      <ul className="claim-list mt-6">
        {rows.map((row) => {
          if (!row) return null;
          const { id, claim } = row;
          return (
            <li key={id}>
              <Link href={`/c/${id}`} className="claim-row">
                <div>
                  <p className="font-medium">
                    {weiToMon(claim.amount)} MON · #{id}
                  </p>
                  <p className="text-sm text-[var(--ink-muted)] truncate">
                    {claim.memo}
                  </p>
                </div>
                <StatusBadge status={claim.status} />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
