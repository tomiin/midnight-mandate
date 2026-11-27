# Mandate · Wave 2 (Sep–Oct 2026)

This page keeps the full Wave 2 record: the contract run live on Midnight Preprod, the 7-step web walkthrough,
how to run it, and how the wallet's addresses and DUST fees work. The current build (Wave 3) is described in the
[main README](../README.md) and [WAVE3.md](WAVE3.md).

## The contract live on Preprod

Wave 2 shipped the Mandate contract and a 7-step walkthrough, run live on Midnight Preprod.

**Try it without a wallet:** [tomiin.github.io/midnight-mandate](https://tomiin.github.io/midnight-mandate/)
replays the real Preprod run, refusals included. ·
**Wave 2 video (2 min, recorded live on Preprod):** [youtu.be/tt_2N3Ekv6U](https://youtu.be/tt_2N3Ekv6U) ·
**Wave 2 deck:** [docs/deck/Mandate-Wave2-deck.pdf](deck/Mandate-Wave2-deck.pdf)

![Wave 2 on Preprod: steps 5 and 7 refused, over budget and agent fired](screenshots/02-refusals-dark.png)


| | |
|---|---|
| **Contract** | `5c7f2cc3e8d8bdc554ae3b3e5d65522705341e578c362da2261ab1c70f969757` |
| **Explorer** | [View contract](https://preprod.midnightexplorer.com/contracts/0x5c7f2cc3e8d8bdc554ae3b3e5d65522705341e578c362da2261ab1c70f969757) |
| **Deployed** | Sep 14, 2026, from the web UI in this repo |
| **Full run** | Sep 17, 2026: all 7 walkthrough steps behaved as designed (table below) |
| **Public ledger after the run** | 1 grant issued · 1 time exercised · period 1 · 0 active agents (1 revoked) |
| **Cascade backup** | Action `88119`, Lumera tx `7F689ADB…50176011`, block 6,674,184 ([verify](CASCADE.md#verifying-the-cascade-backups-yourself)) |

| Step | Result |
|---|---|
| 1. Hire agent | done |
| 2. Set $500 travel budget | done |
| 3. Authorize | done |
| 4. Book flight, $250 | done |
| 5. Book hotel, $251 | **refused**: `category budget exceeded for this period` ($1 over) |
| 6. Fire agent | done |
| 7. Fired agent books $1 | **refused**: `agent is not currently authorized` |

"Times exercised" reads 1, not 3: the two refusals never reached the chain.

**Recorded run, Sep 30, 2026** (this is the one in the demo video): contract
`49ef1c9bec0a0e5e8ab6214184842ea15b6d68c50b6654d12e7ebedfc19d55b9`, same 7 steps,
same result: both refusals for their own reasons, and the ledger again reads
1 grant · 1 time exercised · period 1 · 0 active agents (1 revoked). Cascade
backup for this agent: action `88139`.

The first deployment, `cb02871d…528fab10` (deploy tx
`0x9de449e5…0a5bdb49`, block 2,551,824), is still on Preprod; the run above
used the newer contract.

Proving is wallet-delegated through the Midnight DApp Connector: the wallet
holds the keys and builds the proofs, and the app only reads public state
from the indexer. On Preprod today that still needs a local proof server,
because the remote one rejects proofs this size (see below).

## Running the Wave 2 web UI

> **Running the Wave 3 travel app (Mandate Travel Lite)?** Follow [docs/WAVE3.md](WAVE3.md) (Preprod, ledger 9). This section covers the Wave 2 contract web UI and walkthrough, built on the ledger 8 stack that Preprod ran until 9 Nov 2026. To run it as it was, check out commit `7d7a8e1` (`git checkout 7d7a8e1`); the `ui/` and `api/` folders on `main` are kept for reference and are not part of the npm workspace any more.

### What you need

| | |
|---|---|
| **A Midnight wallet** | Lace, or any wallet implementing the DApp Connector API. |
| **Set to Preprod** | The app requests `preprod`; a wallet on another network will refuse to connect and say so. |
| **Some tNIGHT** | It is never spent. It generates the DUST that pays fees. 1,000 tNIGHT is ample. |
| **A local proof server** | Required — see below. |
| **Node 22+ and Docker** | Node to run the app, Docker for the proof server. |

### The proof server requirement

Lace defaults its Proof Server setting to **Remote**
(`https://proof-server.preprod.midnight.network`). With that default, calling a
circuit fails: the server accepts `GET /version` and `POST /check`, then
returns **403 Forbidden** on `POST /prove`, served by `awselb/2.0` as HTML.
That is a load balancer rejecting the request before it reaches the prover —
most likely because the body is ~2.8 MB — not an error from the proving
service, and not something a DApp can work around.

Run a proof server locally instead. It reports version `8.1.0`, matching the
version Preprod's own remote prover reports, so there is no version skew:

```bash
docker run -d --name midnight-proof-server -p 6300:6300 \
  midnightntwrk/proof-server:8.1.0 -- midnight-proof-server -v

curl -sf http://localhost:6300/health    # {"status":"ok",...}
curl -sf http://localhost:6300/version   # 8.1.0
```

Then in Lace: **Settings → Midnight Settings → Proof Server → Local
(`http://localhost:6300`)**.

Proving happens entirely on your machine either way — the app never runs a
proof server of its own and never sees your keys. It delegates proving to the
wallet through the connector's `getProvingProvider`, so whichever prover you
configure is the one that runs.

### Start the app

```bash
npm install
npm run build -w mandate-contract     # builds the TypeScript witnesses
npm run build -w mandate-api
cd ui
npm run copy-contract-keys            # stages ZK assets into public/
npm run dev
```

Open `http://localhost:5173`, connect your wallet, then either **Deploy to
Preprod** for a contract you control, or paste an existing address to watch
one read-only.

### The walkthrough

Seven steps, run in order. Five are real transactions; steps 5 and 7 are
refusals that cost nothing, because the contract's asserts fire during local
circuit execution before a transaction is ever constructed.

| # | Step | Expected |
|---|---|---|
| 1 | Register the agent | on-chain |
| 2 | Set a 500 cap on a category | on-chain |
| 3 | Issue the authorization | on-chain |
| 4 | Agent spends 200 | on-chain, succeeds |
| 5 | Agent tries to spend 400 | **refused** — "category budget exceeded for this period" |
| 6 | Revoke the agent | on-chain |
| 7 | Revoked agent tries to spend 100 | **refused** — "agent is not currently authorized" |

Afterwards the public ledger reads `grants issued 1, times exercised 1`. The
two refusals left no trace, which is the point: enforcement happens before
anything is submitted or paid for.

Contract state is immutable and cumulative, so a second run on the same
contract no longer starts from zero. **Start fresh** deploys a new contract —
the only way to replay the sequence cleanly.

### Keep the contract address

The address is the only thing you need to keep. Everything a contract has
recorded — grants issued, exercises, budget periods, which agents are still
authorized — lives on-chain and can be read back by anyone holding it.

The app keeps a local list of contracts you have deployed or joined, and
remembers how far through the walkthrough you got on each one. That list is a
convenience stored in your browser. It is **not** where the data lives. Clear
your browser, switch machines, or use a different wallet, and you can paste
the address straight back in to reconnect — or open it on the
[explorer](https://preprod.midnightexplorer.com/) without any wallet at all.

Two things worth being precise about:

- **Anyone with the address can read the public counters.** That is by
  design, and it is the part that stays private that matters: the amounts,
  the limits, the agent identities and who transacted with whom are never
  published. See [What each party sees](../README.md#what-each-party-sees).
- **Only the deploying wallet is the principal.** If you paste in a contract
  someone else deployed, you can watch its public state, but registering
  agents, setting limits, issuing grants and revoking will all be refused —
  correctly. Deploy your own to drive the full walkthrough.

### Running the tests

```bash
npm test -w mandate-contract   # 18 at the time (21 today) — contract behaviour, incl. adversarial cases
npm test -w mandate-ui         #  7 — wallet connection, provider assembly
cd policy && npm install && npm test   # 15 — policy-backup crypto
```

## Which address does Mandate use, and why?

Midnight separates three things most chains combine, and a wallet shows all
three. The app displays both addresses so this is never ambiguous.

| | What it is | What Mandate does with it |
|---|---|---|
| **Unshielded address** | Holds **NIGHT**. This is what a faucet sends to. | Nothing directly. NIGHT is never spent on fees. |
| **Shielded address** | Your **Zswap** identity (`CoinPublicKey` + `EncPublicKey`). | Supplied to the SDK because every contract transaction carries a Zswap component — but no shielded value ever moves. |
| **DUST** | A third token type of its own (`{ tag: 'dust' }`), with its own address and balance. | **This is what actually pays the fees.** |

**NIGHT is not the fee token — it is the asset that produces the fee token.**
From `@midnight-ntwrk/ledger-v8`: `DustParameters(nightDustRatio,
generationDecayRate, dustGracePeriodSeconds)` and `DustOutput { ...,
backingNight }`. NIGHT generates DUST continuously up to a cap, DUST decays,
and `feeToken()` returns a `DustTokenType`. Your NIGHT balance does not go
down when you transact.

**Why the shielded key is required even though nothing is shielded here.**
`WalletProvider` demands `getCoinPublicKey()` and `getEncryptionPublicKey()`,
and those are Zswap concepts — the connector only issues them from
`getShieldedAddresses()`. `getUnshieldedAddress()` returns an address and no
keys at all, so there is no unshielded substitute. Mandate supplies a Zswap
identity and then never uses it: grep the contract for `send`, `receive`,
`mint`, `coin`, `zswap` or `token` and you get nothing, and the deploy
transaction recorded **0 created outputs and 0 spent outputs**.

**Verifiable on our own deployment.** The deploy tx shows
`Transaction Fee: 1 SPECK` (1 tDUST = 10^15 SPECK), zero shielded outputs
either way, and one Dust Ledger Event. Fees came from DUST; nothing else
moved.

**A note on fee privacy.** `DustSpend` exposes only `vFee`, `oldNullifier`,
`newCommitment` and `proof` — no owner and no address — so paying a fee does
not publish which wallet paid it, and the explorer shows no sender on our
transaction. We have not established whether long chains of successor DUST
UTXOs are analytically linkable; that question is left open rather than
claimed either way.
