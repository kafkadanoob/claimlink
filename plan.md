# ClaimLink — Implementation Plan (Spark / Monad)

**Working title:** ClaimLink  
**Hackathon:** BuildAnything Spark · Monad  
**Deadline:** Jul 19, 2026 11:59 PM UTC  
**One-liner:** I fronted cash IRL. You open a link. You pay. Shared onchain proof. Done.

---

## 0. Originality & competitive honesty

### Are we lifting someone else’s idea?

**No — same problem space, different product.** Friend-money is a category (Splitwise, Venmo, SplitMon). Spark entries will cluster there. We win by **mechanism + UX wedge**, not by inventing “people owe each other money.”

### Closest Spark neighbor: [SplitMon](https://github.com/EVM0x/splitmon)

| Dimension | SplitMon | **ClaimLink (us)** |
|-----------|----------|---------------------|
| Mental model | “Create a **group split**” | “I already **fronted IRL** — pay **this claim**” |
| Parties | N participants (addresses up front) | **1 creditor → 1 claim → 1 pay path** (link) |
| Who locks funds first? | Creator **funds** the split (payable create) | Creditor **does not** lock funds; debtor **pays** the claim |
| Identity of debtor | Must be in `participants[]` | **Anyone with the link** (optional: lock to one address later) |
| Primary artifact | Split ID | **Shareable URL + human receipt page** |
| Refund model | Deadline → everyone refunds pot | Creditor **cancel**; no pot to refund |
| Settlement | Pot fills → release to creator | Pay **routes to creditor**; status → Paid |
| Scope | Multi-party accounting | **Zero-install 1:1 settlement link** |

### Other non-copy anchors

- **Venmo request:** chat-speed request UX — we keep the speed, drop the app silo.
- **Splitwise:** shared memory of debt — we keep “shared truth,” drop the ledger social network.
- **Invoice / payment link (Stripe):** pay-by-link — we bring that pattern onchain for **friend-scale** amounts on Monad.

### What makes ClaimLink *ours* (must ship these differentiators)

1. **Post-front, not pre-split** — capture the moment *after* you already paid IRL.  
2. **Link is the product** — debtor never creates an account or joins a group.  
3. **Receipt page is first-class** — status + memo + amount + tx is the shared truth for both humans.  
4. **No escrow pot for the simple path** — direct pay-to-creditor via contract bookkeeping (or pay with exact `msg.value` to creditor).  
5. **Creditor cancel** — “they paid cash / never mind” without trapped funds.

### Explicit non-goals (avoid looking like a clone)

- No multi-participant pot with `participants[]`  
- No “fund the split then release”  
- No trip groups, nets, or ongoing balance ledgers (v1)  
- No social graph, chat, or AI  

**Verdict:** Category is crowded; **our wedge is original enough for Spark** if we stay ruthlessly 1:1 link-first and do not reimplement SplitMon’s pot model.

---

## 1. Product definition

### Problem (submission copy)

I keep fronting money for friends (Uber, dinner, tickets). Tracking apps need everyone to sign up. Payment apps need the same network. Texts get ignored. I need a **pay link with shared truth** — open, pay, done — without becoming a collections agent.

### Solution

**ClaimLink** lets you create an onchain payment claim in seconds: amount + human memo → unique URL. Drop it in any chat. They connect a wallet, pay exact MON, and both of you see a permanent **Paid** receipt on Monad.

### Success criteria (MVP done when)

- [ ] Create claim on Monad testnet (amount + memo)  
- [ ] Share `/c/[id]` link  
- [ ] Second wallet pays exact amount; creditor receives funds  
- [ ] Status page shows Open → Paid with tx hash  
- [ ] Creditor can cancel an open claim  
- [ ] Live deploy (Vercel) + public GitHub + demo video path  
- [ ] No placeholder/fake success states  

### User journeys

**A. Creditor (you)**  
1. Connect wallet → New Claim  
2. Enter amount (MON) + memo (“Uber from airport”)  
3. Submit tx → get link + copy/QR  
4. Optional: open My Claims; cancel if needed  

**B. Debtor (friend)**  
1. Open link (no app install)  
2. See amount, memo, creditor, status  
3. Connect wallet → Pay  
4. Land on Paid receipt  

**C. Anyone (proof)**  
1. Open same link later → still shows Paid + explorer link  

---

## 2. Why Monad (pitch, not fluff)

| Monad trait | ClaimLink benefit |
|-------------|-------------------|
| Very low fees | $6–$40 friend debts stay viable; gas doesn’t eat the social amount |
| Fast finality | Pay at the curb / table; both see Paid before you leave |
| High TPS / parallel exec | Many independent claims/pays at once (dinner rush, demo chaos) |
| Full EVM | Standard Solidity + wagmi/viem + any EVM wallet |

---

## 3. Architecture

```
claimlink/
├── plan.md                 # this plan (also mirrored in session)
├── README.md
├── .gitignore
├── package.json            # workspace root (optional scripts)
├── contracts/
│   ├── foundry.toml
│   ├── src/ClaimLink.sol
│   ├── test/ClaimLink.t.sol
│   └── script/Deploy.s.sol
└── web/                    # Next.js App Router
    ├── package.json
    ├── next.config.ts
    ├── .env.example
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx              # landing + create claim
    │   ├── c/[id]/page.tsx      # claim receipt + pay
    │   ├── me/page.tsx           # my claims (filter by creator)
    │   └── globals.css
    ├── components/
    │   ├── providers.tsx         # wagmi + react-query
    │   ├── connect-button.tsx
    │   ├── create-claim-form.tsx
    │   ├── claim-card.tsx
    │   ├── pay-button.tsx
    │   ├── copy-link-button.tsx
    │   └── status-badge.tsx
    ├── lib/
    │   ├── chain.ts              # Monad testnet config
    │   ├── contracts.ts          # address + ABI
    │   ├── format.ts
    │   └── types.ts
    └── public/
```

### Stack (fixed — do not bike-shed)

| Layer | Choice | Why |
|-------|--------|-----|
| Contract | Solidity 0.8.24 + Foundry | Fast tests, standard Spark tooling |
| Frontend | Next.js 15 (App Router) + TypeScript | Deploy to Vercel in minutes |
| Styling | Tailwind + custom theme (not default AI purple gradient) | Anti-slop; unique identity |
| Web3 | wagmi v2 + viem + @tanstack/react-query | Wallet connect + reads/writes |
| Chain | Monad Testnet (confirm RPC/chainId at deploy time) | Faucet + explorer |
| Hosting | Vercel | Live Project URL for submission |

**Note:** Verify live Monad testnet `chainId` + RPC from [docs.monad.xyz](https://docs.monad.xyz) at build time (community commonly uses testnet RPC `https://testnet-rpc.monad.xyz`; SplitMon referenced chain id `10143` — re-verify before hardcoding).

---

## 4. Smart contract design

### File: `contracts/src/ClaimLink.sol`

**Model:** Claims are records. Paying a claim sends `msg.value == amount` to the **creditor** and marks Paid. No escrow balance held by the contract on the happy path (except briefly in the same tx if we use pull pattern — prefer **direct transfer to creditor in `pay`**).

### Data

```solidity
enum ClaimStatus { Open, Paid, Cancelled }

struct Claim {
    address creditor;
    uint128 amount;      // wei
    uint64  createdAt;
    uint64  paidAt;      // 0 if unpaid
    ClaimStatus status;
    string  memo;        // keep short; enforce max length in contract
    address payer;       // address(0) until paid
    bytes32 paymentTxHint; // optional; may omit and rely on event+explorer
}
```

Use `uint256 claimId` auto-increment starting at 1.

### Functions (MVP only)

| Function | Access | Behavior |
|----------|--------|----------|
| `createClaim(string memo) payable` **OR** `createClaim(uint128 amount, string memo)` | anyone | Creates Open claim; amount in wei as arg (preferred: **non-payable create** with `amount` param so creditor pays only gas) |
| `pay(uint256 id)` payable | anyone | Require Open; `msg.value == amount`; transfer to creditor; status Paid; record payer + timestamp |
| `cancel(uint256 id)` | creditor only | Require Open → Cancelled |
| `getClaim(uint256 id)` view | anyone | Return full struct |
| `claimCount()` view | anyone | Total claims |

**Preferred create signature (no funds locked):**

```solidity
function createClaim(uint128 amount, string calldata memo) external returns (uint256 id);
function pay(uint256 id) external payable;
function cancel(uint256 id) external;
```

### Events

```solidity
event ClaimCreated(uint256 indexed id, address indexed creditor, uint128 amount, string memo);
event ClaimPaid(uint256 indexed id, address indexed payer, uint128 amount);
event ClaimCancelled(uint256 indexed id, address indexed creditor);
```

### Invariants & security

- Reentrancy: checks-effects-interactions; transfer last; use `.call{value:}` and require success  
- `amount > 0`  
- `memo` length cap (e.g. 120 bytes) to limit gas griefing  
- `pay` rejects wrong value (no silent overpay; underpay reverts)  
- `cancel` only Open + only creditor  
- No owner admin, no upgrade proxy, no pause (simpler = more trustworthy for hackathon)  
- Optional stretch (not MVP): `pay` restricted to `expectedPayer` if set  

### Tests (Foundry) — must pass before UI polish

1. create → getClaim Open  
2. pay exact → creditor balance += amount, status Paid  
3. pay wrong amount reverts  
4. double pay reverts  
5. cancel by creditor works; pay after cancel reverts  
6. non-creditor cancel reverts  
7. memo too long reverts  

---

## 5. Frontend design

### Visual identity (anti-slop)

- **Name:** ClaimLink  
- **Tone:** utility receipt, not “Web3 moon”  
- **Palette:** ink/paper (near-black, warm off-white, single accent e.g. mint or amber for Paid)  
- **Type:** one distinctive font pair (e.g. Geist or system + tabular nums for money)  
- **Layout:** mobile-first; primary actions fit one viewport  
- **No:** purple gradients, glassmorphism spam, generic “AI dashboard” chrome  

### Screens

#### `/` Landing + Create
- Headline: “I fronted. Here’s your share.”  
- Sub: “One link. They pay on Monad. You both get proof.”  
- Create form: amount (MON) · memo · Create Claim  
- After create: big **Copy link** + QR + “View claim”  
- Secondary: How it works (3 steps)  

#### `/c/[id]` Claim page (core demo)
- Status badge: Open | Paid | Cancelled  
- Amount large; memo; creditor (truncated); created time  
- If Open + not creditor: **Pay** button  
- If Open + creditor: **Copy link** + **Cancel**  
- If Paid: payer, paid time, explorer link, “Paid” stamp  
- Read-only works without wallet (status truth)  

#### `/me` My claims
- Connect wallet → list claims where `creditor == address` (scan events or iterate recent IDs — see data strategy)  
- Links into `/c/[id]`  

### Data strategy (hackathon-pragmatic)

**Primary:** `getClaim(id)` for `/c/[id]`.  
**My claims:**  
- **MVP:** listen to `ClaimCreated` from contract via `getLogs` filtered by `creditor` (viem), or  
- **Simpler MVP:** localStorage of IDs created in this browser + onchain truth for each ID (works for demo; document limitation)  

**Recommendation:** implement **event log query** for `/me` if RPC allows; fallback localStorage of created IDs so demo never bricks.

### Wallet UX

- Injected wallet + WalletConnect if time  
- Chain guard: prompt switch to Monad testnet  
- Clear errors: wrong network, wrong pay amount, user rejected  

### Env

```
NEXT_PUBLIC_CHAIN_ID=
NEXT_PUBLIC_RPC_URL=
NEXT_PUBLIC_WALLETCONNECT_ID=   # optional
NEXT_PUBLIC_CLAIMLINK_ADDRESS=
NEXT_PUBLIC_EXPLORER_TX_URL=    # prefix for tx links
```

---

## 6. Build order (seamless execution)

### Phase 0 — Repo skeleton (30–45 min)
1. Create `claimlink/` monorepo folders  
2. Foundry init in `contracts/`  
3. Next.js app in `web/`  
4. Root README with problem/solution  
5. `.gitignore`, `.env.example`  

### Phase 1 — Contract (1.5–2.5 h)
1. Implement `ClaimLink.sol`  
2. Write + pass Foundry tests  
3. Deploy script  
4. Deploy to Monad testnet  
5. Export ABI JSON into `web/lib/contracts.ts`  
6. Verify on explorer if easy (nice-to-have)  

### Phase 2 — Web3 wiring (1–2 h)
1. Monad chain config  
2. wagmi providers  
3. Connect button + network check  
4. Typed helpers: create / pay / cancel / getClaim  

### Phase 3 — Core UI (3–5 h)
1. Create form on `/`  
2. Claim page `/c/[id]` with pay + status  
3. Copy link + basic QR  
4. Cancel for creditor  
5. Paid receipt state  

### Phase 4 — Polish + My Claims (1–2 h)
1. `/me` list  
2. Loading / empty / error states  
3. Visual identity pass (no slop)  
4. Mobile layout check  

### Phase 5 — Ship (1–2 h)
1. Vercel deploy  
2. End-to-end two-wallet test  
3. README: setup, address, demo steps  
4. Demo video (≤3 min)  
5. Social post  
6. Spark submission form  

### Buffer
- Faucet delays, RPC quirks, wallet bugs: reserve **2+ hours** before deadline  

---

## 7. Demo script (≤90 seconds for judges)

1. **Problem (10s):** “I paid the Uber. I don’t want another app or a week of DMs.”  
2. **Create (20s):** Connect → 0.5 MON → memo “Uber from airport” → Create → copy link.  
3. **Pay (30s):** Second browser/wallet opens link → Pay → status **Paid**.  
4. **Proof (15s):** Refresh / share same link → permanent receipt + explorer.  
5. **Close (10s):** “No group signup. No pot. Just a claim link on Monad.”  

Record with both wallets pre-funded on testnet.

---

## 8. Submission checklist (Spark)

| Field | Content plan |
|-------|----------------|
| Name | ClaimLink |
| Description | One-link onchain payment claims for money you already fronted |
| Problem | Fronting cash for friends; chasing settlement across apps/texts |
| Solution | Create claim → share URL → they pay → shared Paid receipt on Monad |
| Project URL | Vercel production URL |
| Github | Public repo |
| Category | Monad Testnet (or Mainnet if we deploy there) |
| Contract address | Deployed `ClaimLink` |
| Demo video | Loom/YouTube ≤3 min, public |
| Post URL | X post with #BuildAnything + demo GIF/video |

### Judging agent risks — mitigate

| Risk | Mitigation |
|------|------------|
| Placeholder data | Every success path requires a real tx hash |
| AI slop UI | Custom receipt aesthetic; unique copy |
| Mystery box | README with run steps, address, architecture |
| Pre-hackathon history | Fresh repo; commits during window |
| Clone vibes | README explicitly states 1:1 claim vs group pot splitters |

---

## 9. Out of scope (v1)

- Multi-debtor / group tabs (TableSettle is a future stretch only after MVP is live)  
- ERC-20 (native MON only)  
- Deadline / overdue automation  
- Stake / penalties  
- Mobile native apps  
- Backend/database  
- Account abstraction / gas sponsorship (unless free time)  
- Notifications/email  

**Stretch only if MVP live with hours left:** equal-split “create 3 claims at once” helper (still 1:1 claims under the hood — not a SplitMon pot).

---

## 10. Risk register

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| RPC / chain config wrong | Medium | High | Verify docs + smoke transfer before UI |
| Event indexing flaky for `/me` | Medium | Low | localStorage ID list fallback |
| Judges compare to SplitMon | High | Medium | Differentiation section in README + demo narrative |
| Wallet connect mobile pain | Medium | Medium | Desktop demo primary; QR for claim link not WC |
| Memo storage gas | Low | Low | Cap length |
| Time overrun on polish | High | High | Phase gates: ship pay path before beauty |

---

## 11. File-level implementation notes

### `ClaimLink.sol` sketch (authoritative for build)

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract ClaimLink {
    uint256 public claimCount;

    enum Status { Open, Paid, Cancelled }

    struct Claim {
        address creditor;
        uint128 amount;
        uint64 createdAt;
        uint64 paidAt;
        Status status;
        address payer;
        string memo;
    }

    mapping(uint256 => Claim) public claims;

    uint256 public constant MAX_MEMO = 120;

    event ClaimCreated(uint256 indexed id, address indexed creditor, uint128 amount, string memo);
    event ClaimPaid(uint256 indexed id, address indexed payer, uint128 amount);
    event ClaimCancelled(uint256 indexed id, address indexed creditor);

    function createClaim(uint128 amount, string calldata memo) external returns (uint256 id) {
        require(amount > 0, "amount=0");
        require(bytes(memo).length <= MAX_MEMO, "memo");
        id = ++claimCount;
        claims[id] = Claim({
            creditor: msg.sender,
            amount: amount,
            createdAt: uint64(block.timestamp),
            paidAt: 0,
            status: Status.Open,
            payer: address(0),
            memo: memo
        });
        emit ClaimCreated(id, msg.sender, amount, memo);
    }

    function pay(uint256 id) external payable {
        Claim storage c = claims[id];
        require(c.creditor != address(0), "missing");
        require(c.status == Status.Open, "not open");
        require(msg.value == uint256(c.amount), "bad value");
        c.status = Status.Paid;
        c.payer = msg.sender;
        c.paidAt = uint64(block.timestamp);
        (bool ok, ) = c.creditor.call{value: msg.value}("");
        require(ok, "transfer");
        emit ClaimPaid(id, msg.sender, c.amount);
    }

    function cancel(uint256 id) external {
        Claim storage c = claims[id];
        require(c.creditor == msg.sender, "not creditor");
        require(c.status == Status.Open, "not open");
        c.status = Status.Cancelled;
        emit ClaimCancelled(id, msg.sender);
    }

    function getClaim(uint256 id) external view returns (Claim memory) {
        return claims[id];
    }
}
```

### URL scheme

- Claim id is `uint256` → route `/c/1`, `/c/2`, …  
- Share URL: `https://<host>/c/<id>`  

### Amount UX

- UI inputs MON (human) → convert to wei with viem `parseEther`  
- Display with 4–6 decimal max for readability  

---

## 12. README outline (write at scaffold time)

1. What is ClaimLink (3 sentences)  
2. Problem / Solution  
3. How it differs from group bill splitters  
4. Live demo URL + contract address + explorer  
5. How it works (3 steps)  
6. Tech stack  
7. Local dev  
8. Deploy contract  
9. Demo script  
10. License MIT  

---

## 13. Decision log (locked)

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Product | ClaimLink 1:1 claims | Max originality vs SplitMon pot; min scope |
| Asset | Native MON only | One path; no token approve UX |
| Create | Non-payable; amount arg | Creditor doesn’t lock funds |
| Pay | Exact value → creditor | No stuck escrow on happy path |
| Auth | No app accounts | Wallet = identity |
| Backend | None | Contract is source of truth |
| Group splits | Out of MVP | Avoid clone; add only as stretch multi-claim helper |

---

## 14. Definition of done (ship)

1. Contract deployed on Monad testnet; address in README + env  
2. Foundry tests green  
3. Vercel app: create → pay → paid works with two wallets  
4. README complete  
5. Demo video recorded  
6. X post live  
7. Spark form submitted  

---

## 15. Immediate next actions after plan approval

1. Scaffold `C:\Users\user\claimlink\` with full folder structure  
2. Implement + test contract  
3. Wire web app  
4. Deploy + e2e  
5. Submission pack  

**Do not start with marketing site or multi-feature dashboard.** First green path: `createClaim` → `pay` → Paid UI.
