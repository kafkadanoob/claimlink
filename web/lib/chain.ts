import { defineChain } from "viem";

/** Monad Testnet — verify against https://docs.monad.xyz if RPC changes */
export const monadTestnet = defineChain({
  id: 10143,
  name: "Monad Testnet",
  nativeCurrency: {
    name: "Monad",
    symbol: "MON",
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: [
        process.env.NEXT_PUBLIC_RPC_URL || "https://testnet-rpc.monad.xyz",
      ],
    },
  },
  blockExplorers: {
    default: {
      name: "Monad Explorer",
      url:
        process.env.NEXT_PUBLIC_EXPLORER_URL ||
        "https://testnet.monadexplorer.com",
    },
  },
  testnet: true,
});

export const EXPLORER_TX =
  process.env.NEXT_PUBLIC_EXPLORER_TX_URL ||
  "https://testnet.monadexplorer.com/tx/";

export const EXPLORER_ADDRESS =
  process.env.NEXT_PUBLIC_EXPLORER_ADDRESS_URL ||
  "https://testnet.monadexplorer.com/address/";
