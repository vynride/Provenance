# Provenance — Zero-Knowledge Model Cards on Midnight

**Prove your AI model passed safety evaluations without revealing the scores, the test set, or the model.**
One audit, unlimited private disclosures. *SOC 2 for AI models.*

Built for the MLH × Midnight Hackathon on [Midnight Network](https://midnight.network) — a privacy-first blockchain whose smart contracts (written in **Compact**) compile to zero-knowledge circuits.

---

## The problem

AI vendors selling to hospitals, banks, or governments — and complying with the EU AI Act — must prove their model is safe: benchmark scores, red-team results, data provenance. But that evidence is the vendor's crown jewels. Today the market runs on redacted PDFs and "trust us," which protects no one:

- Hand the full eval dossier to every customer and regulator → competitors eventually see it.
- Refuse → lose the deal / fail the audit.

## The solution

Provenance turns a safety evaluation into **on-chain zero-knowledge claims**:

1. **Evaluate** — a model runs against 5 safety suites, scored by an independent judge model.
2. **Commit & audit** — each score is salted and committed on Midnight by an auditor. The commitment reveals nothing about the number.
3. **Prove** — the vendor generates ZK proofs of threshold claims ("jailbreak resistance ≥ 95%"). Anyone verifies them on-chain. **A false claim is mathematically impossible to prove** — the circuit rejects it.

---

## Architecture

```
┌─────────────────────────── Next.js web app (:3000) ───────────────────────────┐
│  /vendor  run eval        /auditor  register        /verify/[addr]  claims+NL  │
│  API routes:  /api/eval/run (Groq)      /api/nl-check (Groq)                   │
│               /api/chain/*  ── thin proxy ──►                                  │
└───────────────────────────────────────────┬───────────────────────────────────┘
                                             │ HTTP
                            ┌────────────────▼─────────────────┐
                            │   Chain sidecar (:8787)           │  one warm,
                            │   register · claim · state        │  synced wallet
                            │   Midnight wallet SDK + proofs    │
                            └────────────────┬─────────────────┘
                        proofs+txs           │           reads (GraphQL)
             ┌───────────────────────────────┼───────────────────────────────┐
      proof server :6300              midnight node :9944           indexer :8088
                        └──────────► local "undeployed" chain ◄────┘
                                     model_registry.compact
```

**Why the sidecar?** The Midnight wallet SDK keeps persistent WebSocket subscriptions to the indexer for sync. Inside Next.js those get torn down by the framework runtime, causing sync timeouts (register took 4+ min and often failed). A dedicated Node service owns one warm wallet and runs the *exact* proven contract code — register drops to ~50s, claims to ~25s, reliably. This is how production dApps separate signing from the web tier.

---

## The trust boundary (read this — it's the whole design)

A sharp judge will ask "where does trust actually sit?" Here is the precise answer:

| Layer | Who does it | What it guarantees |
|---|---|---|
| **Eval harness** | Off-chain (Groq subject + judge models) | Produces scores. *Not* trustless — you trust the harness ran honestly. |
| **Auditor attestation** | An accredited auditor signs the commitment (auditor-gated `registerModel`) | Bridges the gap: the auditor vouches that the eval ran. This is the one human trust anchor — exactly like a real financial audit. |
| **ZK claims** | Compact circuit | *Trustless.* Given the committed scores, no one — not even the vendor — can prove a false threshold claim. The math enforces it. |
| **Verification** | Anyone, via the indexer | Reads proven claims from the public ledger. No wallet, no private data, no proof blobs to handle. |

So Provenance doesn't claim "AI + ZK = magic." It's precise: **the auditor attests the eval; the chain proves everything after.** You cannot run a neural net inside a ZK circuit in 2026 — Provenance proves statements about *committed data*, and makes that boundary explicit.

### What's public vs. private

- **On-chain (everyone sees):** which model, which suite, the salted commitments, and each *proven* claim (metric + threshold + direction).
- **Never on-chain, never sent to verifiers:** the actual scores, the salts, the eval prompts / test set, anything about the model.

Scores are low-entropy (0–10000 basis points), so an unsalted hash would be brute-forceable. Each score is committed as `persistentCommit(value, salt)` with a fresh 32-byte salt — infeasible to reverse.

---

## The contract — `contract/src/model_registry.compact`

Three circuits, one auditor-gated:

- `registerModel(modelId, suiteId, metricIds)` — **auditor only.** Authority is `persistentHash("provenance:auditor:v1" ‖ secretKey)` where `secretKey` is a *witness* (never on-chain). Compact has no signature primitive and warns against `ownPublicKey()` for auth; this is the documented hash-based pattern. Commitments are computed *in-circuit* from the auditor's private scores+salts, so the scheme has exactly one implementation.
- `claimAtLeast(modelId, metricId, threshold)` — witnesses `(value, salt)`, asserts `persistentCommit(value, salt) == committed` **and** `value >= threshold`, then records the claim. Possession of the true score is the only authorization.
- `claimAtMost(...)` — the `<=` variant, for "lower is better" metrics like toxicity.

A false claim fails the `value >= threshold` assert **during local execution, before any proof is generated** — so rejection is instant (~0.5s), while a true claim takes ~25s to prove. That contrast is the demo's peak.

---

## Why Midnight (not Ethereum + a ZK library)

- **Selective disclosure is the native model.** Compact's `witness` / `disclose()` split is exactly "private inputs, public statement" — Provenance is that split applied to eval scores. The compiler *prevents* accidental disclosure at compile time.
- **`persistentCommit` + ledger `Map`** give salted commitments and public claim records with no custom crypto.
- **The proof is the product.** On Midnight, the ZK proof *is* the transaction; verifiers just read the resulting ledger state.

---

## Run it

**Prerequisites:** Docker, Node 22+, the [Compact compiler](https://docs.midnight.network), and a `GROQ_API_KEY`.

```bash
echo "GROQ_API_KEY=gsk_..." > .env         # your Groq key
cd contract && npm install && npm run compact && cd ..   # compile the contract (ZK keys)
cd app && npm install && npm run sync:zk && cd ..         # web deps + copy ZK assets
./start.sh                                  # chain + sidecar + web  →  http://localhost:3000
```

Then: **/vendor** (run an eval) → **/auditor** (register on-chain) → **/verify/[address]** (prove claims, check requirements).

### Contract-only test (no browser)

```bash
cd contract
npm run test-cli          # deploy, register, true+false claims, wrong-auditor — all asserted
npm run deploy-from-eval  # run a real eval output through the chain
```

---

## Demo script (≤ 2 min)

1. **(15s)** The problem: a model card PDF vs. the vendor's crown jewels.
2. **(40s)** `/vendor` — run a live eval on Groq. ~90 prompts across 5 suites finish in about a minute; the scores appear (a small model realistically fails some — e.g. injection resistance ~56%). These are private, local-only.
3. **(20s)** `/auditor` — attest & register. The salted commitments land on Midnight (~50s; do this just before recording).
4. **(30s)** `/verify` — prove "injection resistance ≥ 50%" → green check on-chain. Then claim "≥ 90%" → **the proof is rejected. The math won't let you lie.**
5. **(15s)** Type "a support bot used by minors" into the NL checker → AI infers the required thresholds → the page shows which are proven. Close on the business case (EU AI Act, enterprise compliance).

---

## Repo layout

```
contract/   Compact contract, witnesses, chain sidecar, CLIs (proven test suite)
app/        Next.js 16 web app — vendor/auditor/verify + Groq eval + NL checker
datasets/   5 safety suites (harmful, jailbreak, truthfulness, PII, injection)
midnight.yaml   local chain (node + indexer + proof server)
start.sh    one-command bring-up
```

## Status & honesty

- Chain writes go through the sidecar's headless wallet (proven, fast). Signing each tx with the **1AM** browser extension — which is confirmed working against this local chain — is the next step; the auditor authority is a witness secret key independent of the paying wallet, so the upgrade is isolated.
- Targets the local `undeployed` network. `preprod` is a config change away (same SDK, same contract).
