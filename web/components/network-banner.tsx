"use client";

import { useAccount, useSwitchChain } from "wagmi";
import { monadTestnet } from "@/lib/chain";
import { isContractConfigured } from "@/lib/contracts";

export function NetworkBanner() {
  const { isConnected, chainId } = useAccount();
  const { switchChain, isPending } = useSwitchChain();
  const wrong = isConnected && chainId !== monadTestnet.id;

  if (!isContractConfigured) {
    return (
      <div className="banner banner-warn" role="status">
        <strong>Contract not configured.</strong> Deploy ClaimLink, then set{" "}
        <code>NEXT_PUBLIC_CLAIMLINK_ADDRESS</code> in{" "}
        <code>web/.env.local</code> and restart the dev server.
      </div>
    );
  }

  if (!wrong) return null;

  return (
    <div className="banner banner-warn" role="alert">
      <div className="banner-row">
        <span>
          <strong>Wrong network.</strong> ClaimLink runs on Monad Testnet.
        </span>
        <button
          type="button"
          className="btn btn-warn btn-sm"
          disabled={isPending}
          onClick={() => switchChain({ chainId: monadTestnet.id })}
        >
          {isPending ? "Switching…" : "Switch to Monad"}
        </button>
      </div>
    </div>
  );
}
