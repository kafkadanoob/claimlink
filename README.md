# ClaimLink

**I fronted. Here’s your share.**

One-link onchain payment claims for money you already paid IRL. Create a claim → drop the URL in any chat → they pay on **Monad** → both of you get a permanent **Paid** receipt.

Built for the [BuildAnything Spark Hackathon](https://buildanything.so/hackathons/spark).

---

## Problem

You front cash for friends (Uber, dinner, tickets). Tracking apps need everyone to sign up. Payment apps need the same network. Texts get ignored. You need **settlement + shared truth**, not another group ledger.

## Solution

ClaimLink is a **1:1 payment claim link**:

1. Connect wallet → enter amount + memo → create claim  
2. Share `/c/<id>` (WhatsApp, iMessage, Telegram — no install)  
3. Friend opens link → pays exact MON → status flips to **Paid**  
4. Same link is the receipt forever  

## Not a group bill splitter

| Group pot splitters | **ClaimLink** |
|---------------------|---------------|
| Multi-participant pots | **One creditor, one claim, one pay** |
| Creator often funds escrow | Creditor **does not** lock funds |
| Addresses / group setup | **Link is enough** |
| Accounting over a trip | **Post-front settlement** right after you paid IRL |

Same problem space as Venmo requests / Splitwise settle-up. Different product: **pay-by-link with onchain proof**.

---

## Live

| | |
|--|--|
| **App** | _TBD after Vercel deploy_ |
| **Contract** | _TBD after testnet deploy_ |
| **Network** | Monad Testnet |
| **Explorer** | _TBD_ |

---

## How it works

```
Creditor                         Debtor
   |                                |
   |-- createClaim(amount, memo) -> |
   |<- claim id + /c/id link -------|
   |                                |
   |         share URL in chat      |
   | -----------------------------> |
   |                                |-- pay(id) + value
   |<- MON + ClaimPaid event -------|
   |                                |
   both open /c/id → status Paid
```

---

## Tech stack

- **Contract:** Solidity 0.8.24 · Hardhat  
- **Web:** Next.js (App Router) · TypeScript · Tailwind  
- **Web3:** wagmi · viem  
- **Chain:** Monad Testnet  

## Repo layout

```
claimlink/
├── plan.md              # full product + build plan
├── contracts/           # ClaimLink.sol, tests, deploy
└── web/                 # Next.js app
```

---

## Local development

### Prerequisites

- Node.js 20+
- Wallet with Monad testnet MON ([faucet](https://faucet.monad.xyz))

### Contract

```bash
cd contracts
npm install
npm test
npm run compile
```

Deploy (set `PRIVATE_KEY` and RPC in `contracts/.env`):

```bash
npm run deploy:testnet
```

Copy the printed address into `web/.env.local`:

```
NEXT_PUBLIC_CLAIMLINK_ADDRESS=0x...
```

### Web

```bash
cd web
npm install
cp .env.example .env.local
# fill env values
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Demo script (≤90s)

1. **Problem:** “I paid the Uber. I don’t want another app or a week of DMs.”  
2. **Create:** amount + memo → Create Claim → copy link  
3. **Pay:** second wallet opens link → Pay → **Paid**  
4. **Proof:** refresh same URL → permanent receipt  

---

## Submission (Spark)

- **Name:** ClaimLink  
- **Category:** Monad Testnet  
- **Problem / Solution:** see above  
- **Project URL / GitHub / Contract / Demo video / Social post:** fill at ship time  

---

## License

MIT
