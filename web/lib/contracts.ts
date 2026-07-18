export const CLAIMLINK_ADDRESS = (process.env
  .NEXT_PUBLIC_CLAIMLINK_ADDRESS ||
  "0x0000000000000000000000000000000000000000") as `0x${string}`;

export const isContractConfigured =
  !!CLAIMLINK_ADDRESS &&
  CLAIMLINK_ADDRESS !== "0x0000000000000000000000000000000000000000";

export const claimLinkAbi = [
  {
    type: "function",
    name: "createClaim",
    stateMutability: "nonpayable",
    inputs: [
      { name: "amount", type: "uint128" },
      { name: "memo", type: "string" },
    ],
    outputs: [{ name: "id", type: "uint256" }],
  },
  {
    type: "function",
    name: "createEqualClaims",
    stateMutability: "nonpayable",
    inputs: [
      { name: "totalAmount", type: "uint128" },
      { name: "parts", type: "uint8" },
      { name: "memo", type: "string" },
    ],
    outputs: [
      { name: "firstId", type: "uint256" },
      { name: "created", type: "uint8" },
    ],
  },
  {
    type: "function",
    name: "pay",
    stateMutability: "payable",
    inputs: [{ name: "id", type: "uint256" }],
    outputs: [],
  },
  {
    type: "function",
    name: "cancel",
    stateMutability: "nonpayable",
    inputs: [{ name: "id", type: "uint256" }],
    outputs: [],
  },
  {
    type: "function",
    name: "getClaim",
    stateMutability: "view",
    inputs: [{ name: "id", type: "uint256" }],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "creditor", type: "address" },
          { name: "amount", type: "uint128" },
          { name: "createdAt", type: "uint64" },
          { name: "paidAt", type: "uint64" },
          { name: "status", type: "uint8" },
          { name: "payer", type: "address" },
          { name: "memo", type: "string" },
        ],
      },
    ],
  },
  {
    type: "function",
    name: "claimCount",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "claims",
    stateMutability: "view",
    inputs: [{ name: "", type: "uint256" }],
    outputs: [
      { name: "creditor", type: "address" },
      { name: "amount", type: "uint128" },
      { name: "createdAt", type: "uint64" },
      { name: "paidAt", type: "uint64" },
      { name: "status", type: "uint8" },
      { name: "payer", type: "address" },
      { name: "memo", type: "string" },
    ],
  },
  {
    type: "event",
    name: "ClaimCreated",
    inputs: [
      { name: "id", type: "uint256", indexed: true },
      { name: "creditor", type: "address", indexed: true },
      { name: "amount", type: "uint128", indexed: false },
      { name: "memo", type: "string", indexed: false },
    ],
  },
  {
    type: "event",
    name: "ClaimPaid",
    inputs: [
      { name: "id", type: "uint256", indexed: true },
      { name: "payer", type: "address", indexed: true },
      { name: "amount", type: "uint128", indexed: false },
    ],
  },
  {
    type: "event",
    name: "ClaimCancelled",
    inputs: [
      { name: "id", type: "uint256", indexed: true },
      { name: "creditor", type: "address", indexed: true },
    ],
  },
  {
    type: "event",
    name: "EqualClaimsCreated",
    inputs: [
      { name: "creditor", type: "address", indexed: true },
      { name: "firstId", type: "uint256", indexed: true },
      { name: "parts", type: "uint8", indexed: false },
      { name: "eachAmount", type: "uint128", indexed: false },
      { name: "memo", type: "string", indexed: false },
    ],
  },
] as const;

export const CLAIM_STATUS = {
  0: "Open",
  1: "Paid",
  2: "Cancelled",
} as const;

export type ClaimStatusKey = keyof typeof CLAIM_STATUS;

export type Claim = {
  creditor: `0x${string}`;
  amount: bigint;
  createdAt: bigint;
  paidAt: bigint;
  status: number;
  payer: `0x${string}`;
  memo: string;
};

export const PRESETS = [
  { label: "Uber", amount: "0.5", memo: "Uber from airport" },
  { label: "Dinner", amount: "1.2", memo: "Dinner — I put the card down" },
  { label: "Tickets", amount: "2", memo: "Concert tickets I bought" },
  { label: "Groceries", amount: "0.8", memo: "Shared groceries this week" },
] as const;
