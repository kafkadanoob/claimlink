# ClaimLink — UI/UX & Frontend Handoff

**Audience:** UI/UX designer + frontend dev  
**Goal of your work:** When a Spark judge opens the app (or the demo video first frame), they should **instantly** understand: *what it is, who it’s for, that it’s real, and that it’s not another group bill splitter.*  
**Tone you own:** Trust, human settlement, receipt — not “Web3 dashboard,” not fintech purple, not AI slop.

---

## 1. Read this in 60 seconds

### Product
**ClaimLink** = after you front money IRL (Uber, dinner, tickets), you create a **pay link**. Friend opens it, pays on **Monad**, same link becomes a permanent **Paid receipt**.

### Not this
| ❌ Not | ✅ Is |
|--------|--------|
| Group bill splitter / shared pot | **1:1 claim link** (or N independent links) |
| Splitwise ledger | Settlement object, not accounting app |
| Venmo social network | Wallet + URL, no app install for debtor |
| DeFi yield / points / AI agent | Boring useful money tool |
| Escrow where creator locks funds | Creditor never locks; debtor pays exact amount |

### One sentence for the hero
> **I fronted. Here’s your share.**  
> Pay link + onchain receipt for money you already put down.

### Judge test (your design fails if…)
A stranger lands on `/` for **3 seconds** and cannot answer:
1. What problem is this?  
2. What do I do next?  
3. Why is this not Splitwise/SplitMon?

---

## 2. Who is looking (design for them)

### Primary “user” for the next 48 hours: **Spark judges**
- Skim fast  
- Click twice  
- Hate mystery, vaporware, and generic AI UI  
- Reward: *“this saved my roommate 20 minutes”* over *“this leverages ZK”*

### Secondary: real users in the demo story
- **Creditor (you):** just paid IRL, slightly annoyed, wants a link now  
- **Debtor (friend):** got a chat link, wants to pay in one minute without learning crypto culture  

### Emotional arc
1. **Recognition** — “I’ve been that person who fronted.”  
2. **Relief** — “I can send a link instead of nagging.”  
3. **Proof** — “PAID stamp / receipt — argument over.”  

Your UI should produce that arc without a tutorial.

---

## 3. Product rules that constrain design

These are **product law**, not suggestions:

1. **Post-front only** — money already spent IRL; we are not “split the bill before anyone pays.”  
2. **Link is the product** — debtor never signs up, never joins a group.  
3. **Receipt is first-class** — `/c/[id]` must look screenshot-worthy for a group chat.  
4. **Exact amount** — pay is exact MON; show that clearly.  
5. **No pot** — equal-split = multiple separate claims, each with own link/status.  
6. **Onchain truth** — status Open / Paid / Cancelled comes from chain; never fake success.  
7. **Monad Testnet** — wrong-network must be impossible to miss.  

If a pretty mock violates these, the mock is wrong.

---

## 4. Current app map (what exists in code)

| Route | Role | Priority for redesign |
|-------|------|------------------------|
| `/` | Landing + create claim | **P0** — judge first impression |
| `/c/[id]` | Claim receipt + pay / share / cancel | **P0** — demo climax |
| `/me` | List of my claims | P1 — secondary |

### Key components (implementation lives under `web/`)
- `CreateClaimForm` — amount, memo, presets, equal-split, success + share  
- `ClaimView` — receipt, pay CTA, PAID stamp, share  
- `SharePanel` — copy link, copy chat message, share, QR  
- `NetworkBanner` — contract missing / wrong chain  
- `MyClaims` — list  

### Stack (frontend)
- Next.js App Router, TypeScript, Tailwind-style global CSS in `web/app/globals.css`  
- wagmi + viem (wallet)  
- No design system library required — custom CSS is intentional for uniqueness  

### Design files / brand
There is **no Figma yet**. Visual direction is partially expressed in CSS variables (paper/ink/mint). You own elevating this into a coherent system.

---

## 5. Tone & visual identity (set the judge’s mood)

### Brand personality
| Do | Don’t |
|----|--------|
| Paper receipt, sticky note, pocket notebook | Cyber neon, glassmorphism, gradient mesh |
| Calm confidence, slightly dry wit | Hype, “revolutionize payments,” rocket emojis |
| Tabular numbers, clear hierarchy | Dense dashboards, 12 nav items |
| Mobile-first, one viewport for primary action | Horizontal scroll, modal maze |
| One accent color used sparingly | Rainbow Web3 palette |

### Working palette (starting point — refine, don’t randomize)
```
Paper:     #F6F1E8  (page)
Card:      #FFFDF9
Ink:       #1A1714
Muted:     #6B635A
Line:      #D9CFC0
Accent:    #0F6B5C  (paid / primary action)
Open:      cool slate blue
Cancelled: warm gray
Warn:      amber (network issues)
```

### Typography
- UI sans for body (system stack OK)  
- **Numbers:** tabular lining for amounts  
- Avoid generic Inter-everything + purple buttons (AI-slop tell)

### Motion
- Minimal  
- Paid state: clear transition / stamp — not confetti carnival  
- Loading: honest (“Confirm in wallet…”) never fake progress to success  

### Voice (microcopy)
- Human, short, specific  
- Good: “I already paid. Bill them.”  
- Good: “You will send exactly 0.5 MON”  
- Bad: “Seamlessly settle multi-party obligations via decentralized rails”

---

## 6. Information architecture for judges

### Above the fold on `/` (must fit one phone screen if possible)
1. **Name** ClaimLink  
2. **Hook** “I fronted. Here’s your share.”  
3. **One-line problem recognition** (Uber / dinner / “I’ll send it”)  
4. **Primary CTA** Create claim (or Connect → Create)  
5. Optional: 3 tiny steps — not a essay  

### Immediately below (still first scroll)
- Create form (amount, memo, presets)  
- Equal-split as secondary, clearly labeled “not a group pot”

### Supporting (scroll OK)
- Why not Splitwise / group splitters  
- Why Monad (one short block)  
- Diff table  

### Never bury
- Wrong network  
- “Contract not configured” (dev)  
- Exact pay amount on claim page  

---

## 7. Screen-by-screen design brief

### A. Home `/` — “Tone + expectation”

**Job:** Judge knows product in 3s; creditor can create in 30s.

**Must include**
- Hero with personal scene (not feature list)  
- Create flow: amount (MON), memo, create  
- Presets: Uber / Dinner / Tickets / Groceries (editable after click)  
- Equal-split toggle with plain-language explanation  
- Success state: **link is hero** — copy chat message, copy link, QR, open claim  

**Success state copy pattern (keep)**
```
I fronted {amount} MON for {memo}. Pay your share here (Monad): {url}
```

**Equal-split success**
- List of N links (Claim #12, #13, #14…)  
- Each independently shareable  
- Microcopy: “Separate claims — friends can pay at the same time”

**Empty / blocked states**
- Not connected → Connect wallet  
- Wrong network → Switch to Monad (loud, not a toast)  
- No contract address → clear config message (dev)  

---

### B. Claim `/c/[id]` — “Receipt is the product”

**Job:** Debtor pays without thinking; creditor feels proof; screenshot works in WhatsApp.

**Visual metaphor:** Paper receipt / carbon copy — not a dapp settings page.

**Hierarchy**
1. Status badge (Open / Paid / Cancelled)  
2. Huge amount + MON  
3. Memo as “For: …”  
4. Meta: owed to, opened, paid by/at  
5. Primary action (context-dependent)  

**States to design explicitly**

| State | Who | Primary UI |
|-------|-----|------------|
| Open · creditor | You | Share panel (QR, copy message) + Cancel secondary |
| Open · debtor | Friend | **Pay exactly X MON** giant button + faucet hint |
| Open · no wallet | Friend | Readable receipt + Connect |
| Paid | Anyone | PAID stamp + share receipt + explorer tx optional |
| Cancelled | Anyone | Calm “nothing to pay” |
| Not found | Anyone | Human error, not stack trace |

**Pay box requirements**
- Exact amount repeated  
- Button label includes amount  
- Pending: “Confirm in wallet…”  
- Errors in plain English (wrong amount, rejected, need faucet)  

**Paid state requirements**
- Unmistakable PAID treatment  
- Same URL still looks like a receipt  
- Line judges can screenshot: “Settled on Monad”

---

### C. My claims `/me` — “Lightweight ledger”

**Job:** Creditor finds past links. Not the star of the demo.

- List rows: amount · memo · status · link to `/c/id`  
- Empty: “Create one after you front cash”  
- Don’t turn this into a banking app  

---

## 8. Core flows (design as sequences)

### Flow 1 — Demo hero (must be gorgeous)
```
Home → preset Uber → Create → success share panel
→ open /c/id as debtor (2nd wallet) → Pay → PAID stamp
```
Design every step so a **video can cut every 3–5 seconds** with a clear visual beat.

### Flow 2 — Table / Monad moment
```
Home → Dinner + equal split (3) → 3 links
→ two wallets pay two links in parallel
```
UI should make “independent links, not a pot” obvious.

### Flow 3 — Cancel
```
Create → Cancel → status Cancelled → pay blocked
```

---

## 9. Content bank (approved product language)

### Names
- **Product:** ClaimLink  
- **Object:** claim / claim link / receipt  
- Avoid: invoice (too B2B), escrow, vault, pool, split group  

### Headlines (pick one primary)
1. I fronted. Here’s your share.  
2. I already paid. Bill them.  
3. Stop chasing. Send a claim link.  

### Problem blurb (short)
> You put the card down. They said “I’ll send it.” Days pass.  
> ClaimLink is a pay link + permanent proof — no group app.

### Differentiation one-liner
> Not a group pot. One person fronted. One link. They pay. Same link is the receipt.

### Status labels
- Open  
- Paid  
- Cancelled  

### Button labels
- Create claim link  
- Create N claim links  
- Pay {amount} MON now  
- Copy link / Copy chat message / Share…  
- Cancel (they paid cash / never mind)  
- Switch to Monad  

---

## 10. Anti-patterns (hackathon auto-fail vibes)

Do **not** ship:
- Purple gradients + glass cards + generic “Connect Wallet” hero only  
- Landing that looks like a SaaS marketing template with no product  
- Fake “Success!” without a real tx  
- Hiding pay behind 4 steps of onboarding  
- Crypto jargon (gasless abstraction theater, “revolutionize,” “web3 native social graph”)  
- Cluttered nav (Home, Dashboard, Explore, Bridge, Stake…)  
- Tutorial special: looks like “build a dapp in 10 minutes” clone  

Judges’ line: *If it looks like AI made a dapp landing page, you lose before the contract matters.*

---

## 11. Deliverables we need from you

### Must-have
1. **Figma (or equivalent)**  
   - Mobile frames (primary) + desktop for home & claim  
   - All claim states (open creditor / open debtor / paid / cancelled / error)  
   - Create success (1 link + multi-link)  
2. **Component notes**  
   - Type scale, spacing, button hierarchy, badge styles  
3. **Clickable prototype** of demo path (home → create → pay → paid)  
4. **First-frame storyboard** for demo video (5–8 frames)  
5. **Copy freeze** on hero + claim page (with eng)  

### Nice-to-have
- Light motion spec for PAID  
- Share sheet layout for iOS-style native share  
- Empty/error illustrations (minimal, not mascot spam)  

### Out of scope for v1 (do not expand product)
- Profiles, chat, notifications, multi-currency, credit scores  
- Full trip accounting, nets, recurring bills  
- Token lists, bridges, portfolio  

---

## 12. Frontend implementation notes

### Where to work
```
web/app/          pages
web/components/   UI
web/app/globals.css  current visual system
web/lib/          chain, ABI, formatting, share text
```

### Constraints
- Keep wallet via **wagmi** (`ConnectButton`, chain switch)  
- Contract ABI/address in `web/lib/contracts.ts`  
- Claim IDs are numeric URLs: `/c/1`  
- Share helpers: `web/lib/share.ts`  
- Do not mock Paid status in UI without chain confirmation  
- QR currently via external image API — replace with local QR lib if you prefer  

### Responsive
- Design **390px width** first  
- Primary actions full-width on mobile  
- Claim receipt must not require horizontal scroll  

### Accessibility
- Contrast on paper background  
- Buttons with clear focus  
- Status not color-only (badge text + color)  

---

## 13. How this maps to Spark judging (design checklist)

| Judge concern | Design response |
|---------------|-----------------|
| What is this? | Hero scene + one sentence in viewport |
| Is it practical? | Uber/dinner presets, chat-share language |
| Is it onchain / real? | Status from chain, tx link, no fake success |
| AI slop? | Unique receipt identity, restrained palette |
| Clone of bill splitter? | Explicit “not a pot” copy on home + equal-split |
| Can I demo in 90s? | Linear path, big beats: Create → Link → Pay → PAID |
| Mystery box? | Obvious empty states, readable errors |

---

## 14. Reference scenarios (design with these open)

### Scenario A — Uber (primary demo)
- Amount: 0.5 MON  
- Memo: “Uber from airport”  
- Single link to one friend  

### Scenario B — Dinner table (Monad parallel)
- Total: 3 MON, 3 people  
- Three links, two paid, one open  
- Visual: partial settlement is OK — independent claims  

### Scenario C — Cancel
- Memo: “Coffee”  
- Creditor cancels after friend paid cash  

---

## 15. Success criteria for your redesign

You’re done when:

1. **3-second test** passes with 3 cold viewers.  
2. Demo path needs **zero verbal explanation** of what a “claim” is (UI teaches it).  
3. Paid receipt looks good as a **phone screenshot in a group chat**.  
4. Nobody mistakes it for a **group escrow splitter** or a **generic AI dapp**.  
5. Frontend can implement without inventing new product features.  

---

## 16. People / ownership

| Role | Owns |
|------|------|
| **You (UI/UX + FE)** | Visual system, UX clarity, FE polish, judge-first impression |
| **Product / builder** | Contract, deploy, chain config, Spark submission, demo recording |
| **Shared** | Final copy on hero + claim page, demo storyboard |

### Blockers only product can clear
- Live contract address on Monad testnet  
- Hosted URL (Vercel)  
- Real MON in demo wallets  

Design can proceed fully on mocks; FE can integrate against local/testnet once address exists.

---

## 17. Links & reading order for the designer

1. **This file** — design truth  
2. `README.md` — product + Spark positioning  
3. `plan.md` — full build plan / originality vs SplitMon  
4. Running app: `cd web && npm run dev` → http://localhost:3000  
5. Contract: `contracts/src/ClaimLink.sol` (optional for FE)  

---

## 18. Message you can paste to the designer

> ClaimLink is a **post-front pay link** on Monad: you already paid IRL, you send a link, they pay, same link is the receipt.  
> Design for **Spark judges** first — 3-second clarity, receipt aesthetic, no AI-slop dapp chrome, explicit “not a group pot.”  
> Priority screens: **Home create** and **Claim receipt/pay**.  
> Success = demo path Create → Share → Pay → **PAID** is obvious without narration.  
> Full brief: `DESIGN_HANDOFF.md`.

---

*Handoff version: 2026-07-18 · Product: ClaimLink · Hackathon: BuildAnything Spark / Monad*
