"use client";

import { useAccount, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import { monadTestnet } from "@/lib/chain";
import { shortAddress } from "@/lib/format";

export function ConnectButton() {
  const { address, isConnected, chainId } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain, isPending: isSwitching } = useSwitchChain();

  if (!isConnected) {
    return (
      <button
        type="button"
        className="btn btn-primary btn-sm"
        disabled={isPending}
        onClick={() => {
          const injected =
            connectors.find((c) => c.id === "injected") ?? connectors[0];
          if (injected) connect({ connector: injected });
        }}
      >
        {isPending ? "Connecting…" : "Connect wallet"}
      </button>
    );
  }

  const wrongNetwork = chainId !== monadTestnet.id;

  return (
    <div className="wallet-cluster">
      {wrongNetwork && (
        <button
          type="button"
          className="btn btn-warn btn-sm"
          disabled={isSwitching}
          onClick={() => switchChain({ chainId: monadTestnet.id })}
        >
          {isSwitching ? "Switching…" : "Switch to Monad"}
        </button>
      )}
      <span className="wallet-addr mono">{shortAddress(address!)}</span>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => disconnect()}
      >
        Disconnect
      </button>
    </div>
  );
}
