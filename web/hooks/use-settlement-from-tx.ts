"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useReadContracts } from "wagmi";
import {
  createPublicClient,
  http,
  type Hex,
  type PublicClient,
} from "viem";
import {
  CLAIMLINK_ADDRESS,
  claimLinkAbi,
  isContractConfigured,
} from "@/lib/contracts";
import { monadTestnet } from "@/lib/chain";
import {
  decodeEqualClaimsBatchFromReceipt,
  deriveClaimIds,
  isValidTxHash,
  parseClaimFromResult,
  settlementErrorMessage,
  summarizeClaims,
  verifySettlementClaims,
  type SettlementBatchMeta,
  type SettlementClaimRow,
  type SettlementErrorCode,
  type SettlementSummary,
} from "@/lib/settlement";

export type SettlementBoardState = {
  status: "idle" | "loading" | "ready" | "error";
  errorCode?: SettlementErrorCode;
  errorMessage?: string;
  batch?: SettlementBatchMeta;
  rows?: SettlementClaimRow[];
  summary?: SettlementSummary;
  updatedAt?: number;
  refresh: () => void;
  isRefreshing: boolean;
};

function getReadClient(): PublicClient {
  return createPublicClient({
    chain: monadTestnet,
    transport: http(
      process.env.NEXT_PUBLIC_RPC_URL || "https://testnet-rpc.monad.xyz"
    ),
  });
}

export function useSettlementFromTx(
  txHash: string | undefined
): SettlementBoardState {
  const [batch, setBatch] = useState<SettlementBatchMeta | null>(null);
  const [phaseError, setPhaseError] = useState<SettlementErrorCode | null>(
    null
  );
  const [loadingReceipt, setLoadingReceipt] = useState(true);
  const [updatedAt, setUpdatedAt] = useState<number | undefined>(undefined);
  const [refreshNonce, setRefreshNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      if (!txHash || !isValidTxHash(txHash)) {
        if (!cancelled) {
          setPhaseError("invalid_url");
          setBatch(null);
          setLoadingReceipt(false);
        }
        return;
      }
      if (!isContractConfigured) {
        if (!cancelled) {
          setPhaseError("unavailable");
          setLoadingReceipt(false);
        }
        return;
      }

      if (!cancelled) {
        setLoadingReceipt(true);
        setPhaseError(null);
      }

      const publicClient = getReadClient();

      try {
        const r = await publicClient.getTransactionReceipt({
          hash: txHash as Hex,
        });
        if (cancelled) return;
        try {
          const b = decodeEqualClaimsBatchFromReceipt(r, CLAIMLINK_ADDRESS);
          setBatch(b);
          setPhaseError(null);
        } catch (e) {
          const msg = e instanceof Error ? e.message : "wrong_tx";
          if (msg === "wrong_tx" || msg === "reverted" || msg === "integrity") {
            setPhaseError(msg as SettlementErrorCode);
          } else {
            setPhaseError("wrong_tx");
          }
          setBatch(null);
        }
      } catch {
        if (cancelled) return;
        try {
          const tx = await publicClient.getTransaction({
            hash: txHash as Hex,
          });
          setPhaseError(tx ? "pending" : "wrong_tx");
        } catch {
          setPhaseError("wrong_tx");
        }
        setBatch(null);
      } finally {
        if (!cancelled) {
          setLoadingReceipt(false);
          setUpdatedAt(Date.now());
        }
      }
    }

    const id = window.setTimeout(() => {
      void run();
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, [txHash, refreshNonce]);

  // Soft poll for receipt path updates (e.g. pending → confirmed)
  useEffect(() => {
    if (phaseError !== "pending") return;
    const id = window.setInterval(() => {
      setRefreshNonce((n) => n + 1);
    }, 5000);
    return () => window.clearInterval(id);
  }, [phaseError]);

  const claimIds = useMemo(() => {
    if (!batch) return [] as bigint[];
    try {
      return deriveClaimIds(batch.firstId, batch.parts);
    } catch {
      return [] as bigint[];
    }
  }, [batch]);

  const contracts = useMemo(
    () =>
      claimIds.map((id) => ({
        address: CLAIMLINK_ADDRESS,
        abi: claimLinkAbi,
        functionName: "getClaim" as const,
        args: [id] as const,
      })),
    [claimIds]
  );

  const {
    data: claimsData,
    isLoading: claimsLoading,
    isFetching,
    isError: claimsError,
    refetch,
  } = useReadContracts({
    contracts,
    query: {
      enabled: !!batch && claimIds.length > 0 && isContractConfigured,
      refetchInterval: 5_000,
    },
  });

  const refresh = useCallback(() => {
    setRefreshNonce((n) => n + 1);
    void refetch();
  }, [refetch]);

  // Refetch claims when tab becomes visible
  useEffect(() => {
    function onVis() {
      if (document.visibilityState === "visible") {
        void refetch();
      }
    }
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [refetch]);

  if (phaseError) {
    return {
      status: "error",
      errorCode: phaseError,
      errorMessage: settlementErrorMessage(phaseError),
      refresh,
      isRefreshing: false,
    };
  }

  if (loadingReceipt || (batch && claimsLoading && !claimsData)) {
    return {
      status: "loading",
      refresh,
      isRefreshing: isFetching,
    };
  }

  if (!batch) {
    return {
      status: loadingReceipt ? "loading" : "idle",
      refresh,
      isRefreshing: false,
    };
  }

  if (claimsError || !claimsData) {
    return {
      status: "error",
      errorCode: "unavailable",
      errorMessage: settlementErrorMessage("unavailable"),
      batch,
      refresh,
      isRefreshing: isFetching,
    };
  }

  try {
    const rows: SettlementClaimRow[] = claimIds.map((id, i) => {
      const result = claimsData[i];
      if (result.status !== "success" || result.result === undefined) {
        throw new Error("integrity");
      }
      const claim = parseClaimFromResult(result.result);
      return { id, claim };
    });

    verifySettlementClaims(batch, rows);
    const summary = summarizeClaims(rows.map((r) => r.claim));

    return {
      status: "ready",
      batch,
      rows,
      summary,
      updatedAt,
      refresh,
      isRefreshing: isFetching,
    };
  } catch {
    return {
      status: "error",
      errorCode: "integrity",
      errorMessage: settlementErrorMessage("integrity"),
      batch,
      refresh,
      isRefreshing: isFetching,
    };
  }
}
