# Mandate · Encrypted backups on Lumera Cascade

How Mandate backs up the principal's policy (agent labels, category meanings, caps) to Lumera Cascade, how the
encryption works, and how to check the backups on chain yourself. Summary in the [main README](../README.md#encrypted-backups-on-lumera-cascade).
Run the commands below from the repository root.

## Verifying the Cascade backups yourself

Keplr's History tab shows "No recent transaction history" for this account
even though the transactions are on chain. That tab is a convenience view
backed by Keplr's own indexing and it does not surface Lumera's custom
action-module messages. Do not treat it as evidence either way — ask the
chain.

Run this from the repo root; it is read-only, needs no wallet and no keys:

```
node scripts/verify-onchain.mjs
```

It prints the account balance and every transaction the address has sent,
with block height, timestamp, result code and message type, plus the two
plain URLs it used so anything it says can be re-checked by hand in a
browser.

### What it showed at the time of writing

Three Cascade action registrations, all `code: 0` (success), all
`/lumera.action.v1.MsgRequestAction`:

| When (UTC) | Block | Transaction | Source |
|---|---|---|---|
| 2026-09-17 20:43:14 | 6674184 | `7F689ADBB4F59895F5092B7BAA8D888C0F5CCFAD514F5139752CBCE550176011` | the browser UI |
| 2026-09-14 04:38:42 | 6617738 | `D137B990925A32488014A1C4526D51AFB3918EA8EE6873C1A29EC08FECEFEC97` | `npm run upload-policy` |
| 2026-09-14 04:29:37 | 6617641 | `9B9368458A3CF047CC94D3D8BBF0B753BA81CA3148AF1CC767E8299F7711C017` | `npm run upload-policy` |

The first of those is Cascade action `88119` — the one the app reports in
its "Backed up" box after a browser upload. Its fee was real: the account
balance fell from 1,964,035 to 1,946,243 ulume across that transaction.

The two earlier rows are the same capability driven from the command line
before it was wired into the UI, which is why the CLI scripts in `policy/`
still exist and still work.

## Where Cascade fits (and where it doesn't)

Not the transaction flow — that stays record-free. The real gap: the principal's own policy (which agents, which
categories, which caps) needs to survive losing a device. On-chain, Mandate
only ever sees `agentId`/`grantLeaf`/category numbers — domain-separated
hashes with no human meaning outside the principal's own head. Cascade
(Lumera's decentralized permanent storage) backs up that mapping.

**Built, and usable two ways — from the app itself, or from the command line:**
- The policy document (agent labels, category meanings, caps) is encrypted
  client-side — AES-256-GCM, key derived by signing a fixed domain string
  (`"mandate:policy-key:v1"`) with the principal's own wallet via ADR-036
  `signArbitrary` and hashing the (deterministic) signature bytes. No
  separate secret to lose — anyone who can act as `principal` can
  re-derive the key; nobody else can.
- Uploaded to Cascade via the SDK's explicit 3-step flow (`prepareFile` ->
  `registerAction` -> `sendFileToSupernodes`) with `isPublic: true`.
  Privacy comes from our own encryption, not Cascade's storage-layer access
  control — deliberate, since the installed SDK's own `downloadPrivate()`
  documents itself as using "a simulated signature for `download_auth`"
  rather than a real one yet.
- **In the app**: the walkthrough's "Cascade backup" card encrypts the
  agent name and cap you typed and uploads them, signing with Keplr on
  lumera-testnet-2. It then keeps a local record of what was backed up and
  when, so it is obvious the job is already done, and warns if the agent,
  name or budget has changed since. **Verified live 2026-09-17** — Cascade
  action `88119`, on-chain transaction
  `7F689ADB…176011` in block `6674184`, `code: 0`, with a real fee paid.
  See "Verifying the Cascade backups yourself" above.
- **From the command line**: `npm run upload-policy` /
  `npm run download-policy` in `policy/` prove the full round trip:
  encrypt -> upload -> download -> decrypt -> same JSON back out.
  **Verified live on lumera-testnet-2, 2026-09-14** (action `88069`) — the
  recovered JSON matched byte-for-byte. The download half currently lives
  only here, which is why these scripts remain.
- **The round trip across both implementations is tested, not assumed.**
  Action `88119` was uploaded from the browser (Web Crypto API, key derived
  from a Keplr `signArbitrary` signature) and then recovered from the
  command line with `npm run download-policy -- 88119` (Node `node:crypto`,
  key derived from the mnemonic-based signer). It decrypted to exactly what
  went in:

  ```json
  { "version": 1, "agentName": "Travel Booking Agent", "category": 1,
    "categoryLabel": "travel", "capUnits": "500" }
  ```

  That is worth more than a format comparison: it shows the ADR-036 key
  derivation is stable across two entirely separate signing
  implementations. Keplr and the local CosmJS signer produce identical
  signature bytes for the fixed domain string, so both land on the same
  AES-256 key — the deterministic-signature property the scheme depends on,
  holding in practice.
- The two halves write the same payload shape — separate base64 `iv`,
  `ciphertext` and `authTag` fields — and differ only in plumbing: Node's
  `node:crypto` on the CLI, the Web Crypto API in the browser, because
  Node's AES-GCM authentication-tag calls are not implemented by the
  browser polyfill for `node:crypto`.
- The on-chain commitments (`authorized`, the Merkle tree of grants) stay
  the actual source of truth for what's enforceable. Cascade only backs up
  the human-readable map to what those hashes mean — losing it doesn't
  break the contract, it just means the principal can't explain what a
  hash was for anymore.

One real gap in the SDK, worth flagging rather than hiding: the npm-
published `@lumera-protocol/sdk-js@0.3.0` doesn't export a way to build a
signer from a plain Node.js mnemonic (`createProgrammaticSigner` exists in
the SDK's own unpublished main branch, not in the release actually
installed here) — `policy/src/wallets/programmatic.ts` is a local,
verified-against-source reimplementation of that same approach.
