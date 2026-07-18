"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAccount, useReadContracts } from "wagmi";
import { zeroAddress } from "viem";
import { claimLinkAbi, CLAIMLINK_ADDRESS, type Claim } from "@/lib/contracts";
import { loadRememberedClaimIds, shortAddress, weiToMon } from "@/lib/format";
import { StatusBadge } from "./status-badge";
import { ConnectButton } from "./connect-button";

export function MyClaims() {
  const { address, isConnected } = useAccount();
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    setIds(loadRememberedClaimIds());
  }, []);

  const contracts = ids.map((id) => ({
    address: CLAIMLINK_ADDRESS,
    abi: claimLinkAbi,
    functionName: "getClaim" as const,
    args: [BigInt(id)] as const,
  }));

  const { data, isLoading } = useReadContracts({
    contracts,
    query: { enabled: ids.length > 0 },
  });

  if (!isConnected) {
    return (
      <div className="card">
        <h2 className="card-title">My claims</h2>
        <p className="card-sub mb-4">Connect to see claims created in this browser.</p>
        <ConnectButton />
      </div>
    );
  }

  const rows =
    data
      ?.map((result, i) => {
        const claim = result.result as Claim | undefined;
        if (!claim || claim.creditor === zeroAddress) return null;
        if (
          address &&
          claim.creditor.toLowerCase() !== address.toLowerCase()
        ) {
          return null;
        }
        return { id: ids[i], claim };
      })
      .filter(Boolean) ?? [];

  return (
    <div className="card">
      <h2 className="card-title">My claims</h2>
      <p className="card-sub">
        Claims created on this device for {shortAddress(address!)}. Onchain truth;
        list is remembered locally for the demo.
      </p>

      {isLoading && <p className="mt-4 hint">Loading…</p>}

      {!isLoading && rows.length === 0 && (
        <p className="mt-6 hint">
          No claims yet.{" "}
          <Link href="/" className="link">
            Create one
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
