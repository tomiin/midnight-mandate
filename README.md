# Mandate

[![Tests](https://github.com/tomiin/midnight-mandate/actions/workflows/tests.yml/badge.svg)](https://github.com/tomiin/midnight-mandate/actions/workflows/tests.yml)

> [!NOTE]
> This project is built on the Midnight Network.

**AI agents that pay inside a budget they can't break.** Mandate is a
spending authorization for AI agents, written in Compact on the Midnight
Network. An agent proves it's authorized and within its budget without
revealing who it works for. Over budget or revoked, it can't build a valid
proof at all, so the contract refuses the payment and nothing is charged.

**Mandate Travel** is the first product on top of it: a travel agency back
office where an AI assistant books and pays for client trips with a Mandate
proof on every payment.

### Try it now (no install, no sign-up)

- **Live demo:** [mandate-demo.tailcab20c.ts.net](https://mandate-demo.tailcab20c.ts.net/). Click **Try the demo**.
  Midnight Preprod, test money, simulated suppliers, reset every night. 17 simulated destinations:
  Lisbon, Barcelona, Paris, London, Madrid, Miami, New York, Nassau, Cancún, São Paulo, Buenos Aires,
  Johannesburg, Nairobi, Mumbai, Delhi, Brisbane and Sydney.
- **Check a real payment on the ledger:** [Verify order NA-N32AZGI ($236)](https://mandate-demo.tailcab20c.ts.net/verify?c=cca849283f400c5d5f4513a787eac663965fa2901377bcd2664a22ac2d3fecaf&m=CheapAir%20%28simulated%29&o=NA-N32AZGI&a=236)
- **Proof it's really zero-knowledge:** [ZK audit](docs/ZK-AUDIT.md). The deployed contract's 7 verifier keys
  match the keys compiled from this source code.

## Wave 3 (Midnight Buildathon, Nov 2026)

**[Demo video (4:42)](https://youtu.be/TmcFZa4_jSI)** ·
**[Deck](docs/deck/Mandate-Wave3-deck.pdf)** ·
**[Judge walkthrough](docs/WAVE3.md)** ·
**[Business case](docs/BUSINESS.md)**

### Live on Midnight Preprod (ledger 9)

| | |
|---|---|
| **Wave 3 contract** | `cca849283f400c5d5f4513a787eac663965fa2901377bcd2664a22ac2d3fecaf` |
| **Explorer** | [View on Subscan](https://midnight-preprod.subscan.io/contract/0xcca849283f400c5d5f4513a787eac663965fa2901377bcd2664a22ac2d3fecaf) (deployment and every contract call) |
| **First payment** | Order `NA-N32AZGI`, $236 flight, paid with a Mandate proof in [block 3,481,901](https://midnight-preprod.subscan.io/extrinsic/3481901-3) (Nov 18, 2026) |
| **Order reference** | `ec6b9619ec6231fc648806606eebe70d20fbd6bc6539ce57d8cce25c305b9ab5` = sha256(`mandate:order:v1\|CheapAir (simulated)\|NA-N32AZGI`); the ledger's `paidOrders` maps it to 236 |
| **Setup on chain** | Travel limit $5,000 · agent registered and authorized |
| **Stack** | Compact 0.36.1 · Midnight.js 5.0.1 · Wallet SDK 2.0.1 · proof server 9.0.2 · Blockfrost Preprod indexer and RPC |

Preprod moved to ledger 9 on Nov 9, 2026, in the middle of this wave. Mandate was migrated to the ledger 9 stack
(the contract source didn't change) and redeployed there. To check the payment yourself, open the [live Verify link](https://mandate-demo.tailcab20c.ts.net/verify?c=cca849283f400c5d5f4513a787eac663965fa2901377bcd2664a22ac2d3fecaf&m=CheapAir%20%28simulated%29&o=NA-N32AZGI&a=236), or run the app on Preprod
(`npm run serve:preprod`) and open its Verify page for order `NA-N32AZGI` at `CheapAir (simulated)` for $236: it
recomputes the order reference and reads the public ledger.

<p>
<img src="docs/screenshots/08-preprod-paid.png" width="49%" alt="Lisbon Weekend trip: $236 CheapAir flight paid with a Mandate proof in Preprod block 3481901">
<img src="docs/screenshots/09-preprod-verify.png" width="49%" alt="Verify page: the $236 payment for order NA-N32AZGI read from the Preprod ledger">
</p>

![The AI booked and paid a $502 flight with a Mandate proof (block 3995); AI view shows it only saw placeholders, never names](docs/screenshots/05-wave3-paid-ai-view.jpg)

*The assistant booked a flight for two and paid it with a Mandate proof on
Midnight. "AI view" is on: the AI saw Client-B3F7 and Traveller-FD23, never
the client's real names.*

### What's new since Wave 2

- **Order-bound payments (contract upgrade).** `exercise(category, amount, orderRef)` now records `orderRef → amount` in a new `paidOrders` ledger map and refuses a second payment for the same order. The merchant computes `orderRef = sha256("mandate:order:v1|merchant|orderId")` itself and checks its own order on the public ledger.
- **Mandate Travel Lite, a travel back office** (simulated providers, clearly labelled): owner sign-in, clients and travellers, trips with the budget the client approved, over-budget bookings sent to **Approvals**, and invoices with who booked what and when.
- **A built-in AI assistant** (Claude): it searches nine simulated providers across 17 destinations, books inside a trip and pays with a Mandate proof, only after a human "yes". Testers get a daily message allowance, or use their own Claude key (kept in the browser tab, never stored).
- **Any AI can use it.** An MCP server for Claude Desktop (`npm run mcp`) and a REST API with an OpenAPI spec (`/api/v1/openapi.json`). On the live demo, **Connect your own agent** issues a demo key for ChatGPT, Gemini, LangChain or any HTTP client.
- **Privacy proxy.** Client, traveller and staff names become placeholders before anything reaches the AI provider, and are swapped back on the agency's machine. **AI view** shows exactly what the AI received.
- **Public verification, no wallet.** Every invoice line has a **Verify** link that recomputes the order reference in the browser and reads the Midnight ledger. No names are shown or stored on chain.
- **Encrypted backups on Lumera Cascade.** Records are sealed on the agency's machine (scrypt + AES-256-GCM) and stored on Cascade. Restore from the backup ID and passphrase.
- **Live public demo, hardened.** Guest sessions, owner actions only on the owner's own machine, rate and size limits, secrets masked in logs, one wallet action at a time, nightly reset.
- **ZK audit.** [docs/ZK-AUDIT.md](docs/ZK-AUDIT.md): recompiled circuits match the committed ones, and the live contract's verifier keys match the source.
- **Tests and CI.** 21 contract tests (3 new) and 41 agent tests (budget → Approvals, no double payment, privacy proxy, demo access rules), run by GitHub Actions on every push.

### Tested end to end (Nov 7, 2026, local Midnight network, shown in the video)

| Step | Result |
|---|---|
| AI books a flight for two, owner says "yes" | **Paid** $502 with a Mandate proof (block 3995) |
| AI books a $768 hotel on a $300 trip | Sent to **Approvals**; owner approves; **paid** |
| Owner revokes the agent, then approves another booking | **Refused by the contract**: `agent is not currently authorized`. Nothing submitted |
| Agent reinstated | Active again |
| Client opens **Verify** from the invoice | "Verified: $768.00 paid for order NA-7B64LO7", read from the public ledger |
| Back up to Cascade | Encrypted backup stored (action 90716) |

<p>
<img src="docs/screenshots/07-wave3-refused.jpg" width="49%" alt="Approved, but the Midnight contract refused the payment: agent is not currently authorized">
<img src="docs/screenshots/06-wave3-verify.jpg" width="49%" alt="Verified: $768.00 paid for order NA-7B64LO7, checked against the public Midnight ledger">
</p>

Run your own copy: [docs/WAVE3.md](docs/WAVE3.md) (Midnight Preprod, ledger 9). The table above was recorded on a local Midnight network on Nov 7. The same app now runs on Preprod; its first payment is shown above.

The full **Mandate Travel** edition adds staff accounts with roles and 2-step sign-in, a tamper-evident audit log, AI guardrails and misuse reporting, encrypted travel documents, saved assistant history and client statements. Those modules are not part of this open-source repository.

**Not hidden:** the cap, running totals and spend amounts are plain numbers on
the public ledger; they just aren't tied to anyone. See
[Honest limits](#honest-limits).

## How Mandate uses Midnight

Midnight keeps two kinds of state. **Public ledger state** lives on chain
and anyone can read it. **Private state** stays on the user's own machine and
only enters the system as input to a zero-knowledge proof. Mandate is built
around that split: the contract ([`contract/src/mandate.compact`](contract/src/mandate.compact))
enforces the rules on public state, while the facts that would identify the
agency or its clients never leave the agency's machine.

```mermaid
flowchart LR
  subgraph Agency["Agency's machine (private)"]
    SK["localSecretKey()<br/>agent's secret key"]
    RID["requestId()<br/>fresh per payment"]
    GP["grantPath()<br/>Merkle path to its grant"]
    PS["Proof server<br/>builds the ZK proof"]
    SK --> PS
    RID --> PS
    GP --> PS
  end
  subgraph Chain["Midnight public ledger"]
    C["Mandate contract<br/>exercise(category, amount, orderRef)"]
    L["agents · authorized · spentRequests<br/>spend · categoryLimit · paidOrders"]
    C --> L
  end
  PS -- "proof + disclosed values only" --> C
  M["Supplier / client"] -- "reads paidOrders[orderRef]<br/>(Verify page, no wallet)" --> L
```

### Public ledger state (what anyone can see)

| Ledger field | Type | What it holds |
|---|---|---|
| `principal` | `sealed Bytes<32>` | The owner's actor id, set once at deploy |
| `agents` | `Map<Bytes<32>, Boolean>` | Agent pseudonym → currently allowed? (the live kill switch) |
| `authorized` | `HistoricMerkleTree<10, Bytes<32>>` | Commitments to every (agent, category) grant. Historic, so older proofs stay valid |
| `spentRequests` | `Map<Bytes<32>, Boolean>` | Nullifiers of payment requests already used (no replays) |
| `period` | `Uint<64>` | Current budget period; spend resets when it advances |
| `spend` | `Map<Bytes<32>, Uint<64>>` | Quota key → amount spent this period |
| `categoryLimit` | `Map<Uint<16>, Uint<64>>` | Category → cap per agent per period |
| `paidOrders` | `Map<Bytes<32>, Uint<64>>` | Order reference → amount paid (Wave 3; one payment per order) |
| `grantsIssued`, `exercisedCount` | `Counter` | Aggregate counts that identify nobody |

### Private state (never on chain)

| Witness | What it is | Why it stays private |
|---|---|---|
| `localSecretKey()` | The agent's (or owner's) secret key | Only a one-way hash of it (`agentId`/`actorId`) ever appears on chain |
| `requestId()` | A fresh id for each payment attempt | Combined with the key into a nullifier, so the request can't be replayed or traced back |
| `grantPath(leaf)` | The Merkle path to this agent's grant | Proves the grant exists without revealing which leaf it is |

Off chain, the agency's back office keeps client names, travellers, passports
and bookings in its own records. Those are never sent to the contract.

### What `exercise()` proves in one zero-knowledge proof

1. The caller holds a grant the owner issued, for this category: Merkle membership in `authorized`, with the path's leaf bound to `grantLeaf(agentId(sk), category)` so a stolen path can't be reused.
2. The agent is still active right now (`agents`), checked on every payment, so revocation takes effect immediately.
3. This request hasn't been processed before (nullifier not in `spentRequests`).
4. Spent this period plus this amount is within the category cap.
5. This order hasn't been paid before (`orderRef` not in `paidOrders`).

Only then does it record the nullifier, the new running total and
`paidOrders[orderRef] = amount`. If any check fails, the proof can't be built,
so the refusal happens on the agency's machine and nothing is submitted.

**Domain separation:** every hash carries its own tag (`mandate:agent:v1`,
`mandate:actor:v1`, `mandate:grant:v1`, `mandate:request:v1`,
`mandate:quota:v1`, `mandate:order:v1`), so values derived from the same key
for different purposes can't be linked or collide.

**What is disclosed, honestly:** each payment discloses the agent's
pseudonym (for the live revocation check), the category, the amount, the
running total and the order reference. That makes one agent's payments
linkable to each other, but not to the agency or client. Hiding the amounts
(private budgets) and making agents unlinkable are the next milestone. See
[Honest limits](#honest-limits).

## The problem

Delegating a task to an AI agent today means one of three bad options: give
it a standing credential (unlimited blast radius if it's compromised or just
wrong), require your approval on every single action (which defeats the
point of delegating), or let whatever it transacts with keep a record of
everything it did on your behalf (a new surveillance log, one step removed
from you instead of on you).

Mandate takes the first option and removes its danger: the agent gets a
standing authorization, but the contract caps what it can spend per period
and the owner can revoke it instantly. The payment trail on the public ledger
carries no names, and the AI provider never sees client names.

What it does not change: a supplier still receives the details it needs to
deliver (for a flight, the passengers' names) and keeps its own order
records. Mandate removes the identity link from the public payment record,
not from the order itself.

## What this does

Mandate gets the enforcement without a public record tied to anyone. It combines three standard
privacy building blocks on Midnight: a Merkle tree of grants, a
zero-knowledge proof that the caller holds one of them, and a nullifier
that stops the same request from being paid twice. (How each one works is
explained in "The technology underneath" below.)

- A **principal** (you) registers an agent and grants it authorization to
  act in a specific category (e.g. "software purchases"), with a per-period
  dollar ceiling set for that category.
- The **agent** holds a secret key. It never registers its real identity
  anywhere; its on-chain presence is a one-way hash.
- To pay, the **agent** calls `exercise()` from its own machine. In one
  zero-knowledge proof it shows: it is currently authorized by the
  principal for this category and hasn't been revoked; this specific
  request hasn't been processed before; and its spend this period, plus
  this amount, doesn't exceed the category's cap. The network checks the
  proof before anything is recorded.
- The **counterparty** (a merchant, an API, a service) doesn't need to
  trust the agent. It recomputes its own order reference and reads the
  public ledger: if `paidOrders` shows that order at that amount, a valid,
  within-budget payment authorization was recorded. The ledger doesn't tell
  it who the principal is, the agent's real identity, or what the category
  means. **The budget itself is not
  private:** the cap per category, the running total and each spend amount
  are plain numbers on the public ledger. What they can't be tied to is a
  person or company. Anyone watching the chain can also tell which of an
  agent's calls came from the same agent; see Honest limits.

## What each party sees

| Party | Learns |
|---|---|
| Principal | Nothing new about individual transactions. Writes a grant. |
| Agent | Its own authorizations. Holds one secret key. |
| Counterparty (merchant) | From the ledger: "this order was paid this amount within a valid mandate", plus what the ledger shows anyone (cap, running total, amount). Not who is behind the agent. In the travel app the supplier also receives the passenger details it needs to ticket, sent directly from the agency's records, never through the AI or the chain. |
| AI provider | Placeholders (Client-B3F7, Traveller-FD23), never client, traveller or staff names. |
| The chain | Opaque 32-byte values, a category, and a running total — including the agent's pseudonym on every call. |

## The technology underneath

- **Midnight** is a blockchain where an app can prove a statement is true
  without publishing the data behind it. The network checks the proof, not
  the data.
- **Zero-knowledge proofs.** A proof is a small piece of math that says "I
  followed these exact rules with my secret inputs." Anyone can check it;
  it reveals nothing about the inputs. The proof is made on the caller's own
  machine (the proof server) and checked by the network against the
  contract's verifier keys. [docs/ZK-AUDIT.md](docs/ZK-AUDIT.md) shows the
  deployed keys match this source code.
- **Compact** is the language the rules are written in. Each `circuit`
  becomes a proof system. Private inputs (the agent's secret key, its grant
  and the Merkle path to it) are **witnesses**: they stay on the caller's
  machine. The compiler refuses to write private data to the public
  ledger unless it is explicitly marked with `disclose()`.
- **Hashes as pseudonyms.** The agent's on-chain identity is a one-way hash
  of its secret key. Every hash carries a label (`mandate:agent:v1`,
  `mandate:order:v1`, …) so a value made for one purpose can't be reused
  for another.
- **Merkle tree of grants.** All grants are committed to one short root
  (`authorized`, a `HistoricMerkleTree`). The agent proves "my grant is in
  this tree" without showing which entry is its own. The leaf is bound to
  the caller's secret key, so nobody can use someone else's grant.
- **Nullifiers.** Each request produces a one-time tag recorded in
  `spentRequests`. The same request can't be processed twice.
- **Per-period budget.** A running total per agent and category is checked
  against the category's cap on every payment and resets with
  `advancePeriod`.

### Two design choices

1. **A grant is reusable.** An agent's budget is meant to be drawn on
   repeatedly until the period's cap is reached, so a grant is checked on
   every call and never used up. Replay protection applies to each
   **request** instead: its id is nullified, so the same purchase can't be
   processed twice, while the grant stays valid for the next one.
2. **The contract enforces the budget, not a human click.** Agents using the
   REST API or MCP pay on their own within the cap; over-budget or revoked
   payments fail. The built-in chat assistant additionally asks for a "yes"
   before each payment, as an extra safety step for the demo, and bookings
   over a trip's budget go to the owner's Approvals.
3. **Revocation takes effect immediately.** A compromised or misbehaving
   agent has to be stopped right away, not just blocked from getting new
   grants. So `exercise()` re-checks the agent's active/revoked status on
   every call.

## Honest limits

Named here rather than left for a reviewer to find.

- **An agent's calls are linkable to each other — across categories and
  across periods.** `exercise()` checks the agent is registered and not
  revoked with a lookup in the public `agents` map, and that lookup
  discloses the agent's pseudonym (`agentId`) on every call. An observer
  can't learn who the agent is in the real world, but can group all of its
  activity together. The per-period quota key is a second, narrower link
  on top of this, not the only one.
- **The same agent key is linkable across deployments.** `agentId` and the
  quota key are derived from the key and a domain tag, but not from the
  contract address, so one agent used with two Mandate contracts produces
  the same pseudonym in both.
- **The circuit names describe the app.** `registerAgent`, `revokeAgent`,
  `issueAuthorization`, `setCategoryLimit` and `exercise` are visible on
  chain, and together they tell anyone reading the contract that this is an
  agent-spending-authorization system. The contents stay private; the
  purpose doesn't.

  Why the pseudonym is public: revocation has to take effect immediately,
  mid-period, which means a live check against state the principal can
  update. Membership in `authorized` is already proven privately, but
  `authorized` is a `HistoricMerkleTree`, which by design accepts proofs
  against any earlier root — so removing a grant from it would not stop an
  agent presenting an older, still-valid proof. The public map was the
  straightforward way to get instant revocation, and it cost linkability.

  **Planned fix (not in this submission):** drop the public `agents` map
  and revoke inside the tree itself — blank the grant's leaf with
  `insertIndexDefault(index)`, then call `resetHistory()` so no earlier
  root containing it still validates. Order matters: resetting first and
  blanking second would leave the pre-revocation root valid. Honest agents
  are unaffected because their witness fetches a fresh path on every call.
  Alongside it, bind `agentId` and the quota key to the contract address.
  Both documented operations exist; neither has been compiled and executed
  in this contract yet, so this is a design, not a claim.
- **The budget is public.** The category, its cap, the running total and
  each spend amount are plain numbers on the ledger. Hiding them (storing
  commitments instead) is planned, not built.
- A compromised agent device can still spend within its remaining budget.
  No contract-level design fixes a device the attacker controls — the
  ceiling limits the damage, it doesn't prevent misuse entirely.
- The principal registry is the trust root. This contract enforces the
  budget; it doesn't verify the agent is a well-behaved AI, only that it's
  the one the principal actually authorized.
- **This is authorization-only. It does not move real value.** See below.
- No third-party security audit yet. The [ZK audit](docs/ZK-AUDIT.md)
  checks that the deployed contract runs this code; it is not a security review.

## Why this doesn't move real money (yet)

Mandate authorizes and records payments; it does not move tokens. Compact
can move token value inside a circuit (`sendUnshielded`, `sendShielded` and
related standard-library functions), so an atomic "proof plus payment" is
possible in principle. It is left out on purpose until it has been tested
end to end on the deployed network.

**Wave 3 note.** The near-term path is a card rail, with Mandate as the
permission layer: Mandate never holds funds. The agency's money stays at the
card-issuing bank; Mandate only creates a one-time card after the Midnight
proof and approves the matching charge, and the AI agent never sees a card
number. See [the path to real money](docs/BUSINESS.md#the-path-to-real-money).

## Encrypted backups on Lumera Cascade

On chain, Mandate only sees hashes and category numbers. The human-readable map (which agent is which, what each
category means, the caps) is encrypted on the owner's machine (AES-256-GCM) and stored on Lumera Cascade, so it
survives losing a device. Losing it never breaks the contract; the on-chain commitments stay the source of truth.
Live backups: Cascade actions 88119 (from the browser, Wave 2) and 90716 (Wave 3 app). Full design, round-trip
tests and an on-chain check you can run yourself: [docs/CASCADE.md](docs/CASCADE.md).

## Circuits

Sizes measured on Nov 27, 2026 with Compact 0.36.1 (`zkir-v3 mock-compile`). `k` is the
circuit-size parameter: a circuit has 2^k rows, and each +1 in k roughly
doubles proving time and memory.

| Circuit | k | rows | Caller | Does |
|---|---|---|---|---|
| `exercise` | 15 | 19,965 | the agent | The core proof: authorized, not revoked, request not replayed, within budget, order not already paid |
| `issueAuthorization` | 14 | 9,873 | principal | Grants a registered agent standing authorization in a category |
| `registerAgent` | 13 | 3,961 | principal | Marks an agent id active |
| `revokeAgent` | 13 | 3,961 | principal | Marks an agent id inactive — checked live at every `exercise()` |
| `setCategoryLimit` | 13 | 3,916 | principal | Sets the per-period spend ceiling for a category |
| `advancePeriod` | 13 | 3,895 | principal | Rolls the period forward; every quota resets |
| `isAgent` | 8 | 146 | anyone (read) | Whether an agent id is currently active |

`exercise` is the expensive one, as expected: it does the Merkle membership
proof, the nullifier check and the budget check in one circuit.

## Build

Compact toolchain 0.36.1 (the ledger 9 toolchain Preprod requires since 9 Nov 2026):

```
cd contract
npm install
npm run compile      # compact compile +0.36.1 src/mandate.compact src/managed/mandate
npm test             # vitest, in-memory simulator, no infrastructure needed
```

7/7 circuits compile; 21/21 contract tests pass on compact-runtime 0.21,
including the order-binding tests.

## Test coverage

77 automated tests, all passing. GitHub Actions runs the contract and agent suites on every push.

- **21 contract tests** (`npm test -w contract`) covering the adversarial cases, not just the happy
  path: a path lifted from someone else's grant is rejected, a request can't be replayed, an order can't be
  paid twice, revocation is enforced at spend time, agent and actor identifiers are domain-separated, and the
  budget is a summed cap rather than a fill count.
- **41 agent tests** (`npm test -w agent`): budget rules and Approvals, no double payment, order references,
  the privacy proxy, and the public demo's access rules and limits.
- **15 backup-crypto tests** (`cd policy && npm install && npm test`): deterministic key derivation, pinned
  domain tag, no plaintext leakage, fresh IV per encryption, and rejection of wrong keys, tampered ciphertext,
  tampered auth tags and swapped IVs.

## Earlier waves

**Wave 2 (Sep–Oct 2026)** shipped the contract and a 7-step walkthrough run live on Preprod: hire an agent, set a
$500 budget, pay $250, then two refusals (over budget by $1, and a fired agent) that never reached the chain.
[Replay it without a wallet](https://tomiin.github.io/midnight-mandate/) ·
[Wave 2 video](https://youtu.be/tt_2N3Ekv6U) · [Wave 2 deck](docs/deck/Mandate-Wave2-deck.pdf) ·
[Full Wave 2 record, how to run it, and how addresses and DUST fees work](docs/WAVE2.md)

![Wave 2 on Preprod: steps 5 and 7 refused, over budget and agent fired](docs/screenshots/02-refusals-dark.png)

## Credits

Built on standard Midnight privacy patterns (Merkle membership proofs,
nullifiers and domain-separated hashes) as used in the Midnight example
contracts.

Licensed under Apache-2.0.
