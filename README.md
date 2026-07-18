# ClaimLink

**I fronted. Here’s your share.**

Post-front payment claims on **Monad**: you already paid IRL → create a claim link → drop it in any chat → they pay → the **same URL** is the permanent receipt.

Built for the [BuildAnything Spark Hackathon](https://buildanything.so/hackathons/spark).

> Not a group bill splitter. Not a pot. Not Splitwise.  
> **1:1 claim links** (or N independent links when you covered the table).

---

## Problem (submission copy)

I keep fronting money for friends — Uber, dinner, tickets. Tracking apps need everyone to sign up. Payment apps need the same network. Texts get ignored. I need **settlement + shared truth**, not another ledger I’ll nag people to clear.

## Solution

ClaimLink is a **pay-by-link claim** on Monad:

1. Connect wallet → amount + memo (what you fronted)  
2. Share `/c/<id>` in WhatsApp / iMessage / Telegram — no install for them  
3. They pay exact MON → status **Paid**  
4. Same link is the human-readable receipt forever  

**Equal split mode:** you fronted the whole table → mint N **independent** 1:1 claims (one link per friend). Still not a shared pot — they can all pay in parallel.

**Settlement board:** after equal-split, open `/settlement/{createTxHash}` to see who has settled. Board membership and statuses are decoded from the chain (`EqualClaimsCreated` + `getClaim`) — not localStorage.

---

## Hard differentiation

| Group pot splitters (e.g. multi-party escrow) | **ClaimLink** |
|-----------------------------------------------|---------------|
| N participants + shared pot | **1 creditor → 1 claim → 1 pay** |
| Creator often funds escrow | Creditor **never** locks funds |
| Need addresses / group setup | **Link is enough** |
| Trip accounting over days | **Post-front** moment: cash already spent IRL |
| One settle path for the group | Optional N **independent** links (parallel pays) |

---

## Why Monad

| Trait | Why it matters here |
|-------|---------------------|
| Very low fees | $6–$40 friend debts stay viable |
| Fast finality | Paid at the curb / table before you leave |
| High TPS / parallel exec | Whole table can hit Pay on separate links at once |
| Full EVM | Normal wallets, no custom chain UX tax |

---

## Live

| | |
|--|--|
| **App** | _TBD after Vercel_ (local: `npm run dev` in `web/`) |
| **Contract** | [`0x0aEa5597281C5d7B458F922BB16ed05DF9c55f1D`](https://testnet.monadexplorer.com/address/0x0aEa5597281C5d7B458F922BB16ed05DF9c55f1D) |
| **Network** | Monad Testnet (chain id `10143`) |
| **Faucet** | https://faucet.monad.xyz |

---

## Demo script (≤90s) — beat the room

1. **Scene (10s):** “I put my card down for the Uber. They said they’d send it. They didn’t.”  
2. **Create (20s):** Preset **Uber** → Create claim → **Copy chat message** + show QR.  
3. **Pay (30s):** Second wallet opens link → **Pay exact MON** → **PAID** stamp.  
4. **Proof (15s):** Refresh same URL — permanent receipt. Optional: **Dinner + equal split** → 3 links → two wallets pay in parallel.  
5. **Close (10s):** “No group app. No pot. Just a claim link on Monad.”

---

## How it works

```
Creditor                              Debtor(s)
   |                                     |
   |-- createClaim / createEqualClaims ->|
   |<- /c/id link(s) --------------------|
   |         share in any chat           |
   | ----------------------------------> |
   |                                     |-- pay(id) + exact value
   |<- MON + Paid receipt ---------------|
```

### Contract surface

- `createClaim(amount, memo)`  
- `createEqualClaims(totalAmount, parts, memo)` — N independent claims  
- `pay(id)` payable exact amount → transfers to creditor  
- `cancel(id)` creditor only  
- `getClaim(id)` / `claimCount()`

---

## Tech stack

- **Contract:** Solidity 0.8.24 · Hardhat  
- **Web:** Next.js · TypeScript · receipt-first UI  
- **Web3:** wagmi · viem  
- **Chain:** Monad Testnet  

```
claimlink/
├── plan.md
├── contracts/
└── web/
```

---

## Local development

### Contract

```bash
cd contracts
npm install
npm test
npm run compile
```

Deploy (`contracts/.env` with `PRIVATE_KEY=`):

```bash
npm run deploy:testnet
```

### Web

```bash
cd web
npm install
cp .env.example .env.local
# set NEXT_PUBLIC_CLAIMLINK_ADDRESS=0x...
npm run dev
```

Open http://localhost:3000

---

## Spark submission fields

| Field | Value |
|-------|--------|
| **Name** | ClaimLink |
| **Description** | One-link onchain payment claims for money you already fronted IRL |
| **Problem** | Fronting cash for friends; chasing settlement across apps and texts |
| **Solution** | Create claim → share URL → they pay on Monad → shared Paid receipt |
| **Category** | Monad Testnet |
| **Project URL** | _Vercel_ |
| **Github** | _public repo_ |
| **Contract** | `0x0aEa5597281C5d7B458F922BB16ed05DF9c55f1D` |
| **Demo video** | Use script above, ≤3 min |
| **Post URL** | X post with real fronted-expense story + #BuildAnything |

---

## License

MIT
