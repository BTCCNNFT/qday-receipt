# Build plan — from registration to submission before 2026-12-03 07:59 CST

Hard deadline: **2026-12-03 07:59 CST** (2026-12-02 23:59 UTC) for BOTH
registration completion and project submission. Work backwards; submit by
06:30 CST at the latest to leave buffer.

## Already done (no XI account needed)

- Rules verified from official docs → `docs/RULES-VERIFIED.md`
- App skeleton in this folder: QoreX connect → hybrid-signed send → read back
  and display both signatures + `pqc_hybrid_verify` verdict (`src/App.tsx`)
- MIT licence, .gitignore, submission draft (`docs/SUBMISSION-DRAFT.md`)
- Local toolchain check: Node v24.22.1 OK (need 22+); git 2.43.0 OK;
  **pnpm not installed** — install before building:
  `npm install -g pnpm` (or `corepack enable && corepack prepare pnpm@latest --activate`)

## Step 1 — XI registers (needs XI, ~10 min)

1. Open https://build.qorechain.io, sign in with GitHub.
2. Choose level **Quantum Pass**.
3. Connect X.
4. Install QoreX (extension), create a NEW throwaway account, switch to
   testnet (diana): unlock → tap version number 7 times → "Switch to testnet
   (diana)". Connect QoreX to the fest site. Registration is complete only
   when GitHub + X + QoreX are all connected [secondary].
5. While there, read the Rules/FAQ pages (eligibility, judging, prize split)
   and screenshot anything about region/KYC/payout.

## Step 2 — Generate the official starter app (proof of kit use, ~5 min)

Jurors check `create-qorechain-dapp` use by hand; keep the generated app
visible in the repo [official FAQ].

```bash
cd ~/workspace/qorechain-build
npx create-qorechain-dapp@latest apps/web -t hardhat --network testnet --package-manager pnpm
```

(If the CLI refuses a nested path, generate `qday-demo` beside this folder
and move it to `apps/web` keeping its structure.) Then add to README: folder
name + exact command run.

## Step 3 — Fund the testnet account (~5 min, needs XI sign-in)

1. Faucet: https://dashboard.qorechain.io/faucet — sign in, ensure Testnet,
   paste the `qor1...` address, Request Tokens (100 QOR / 24h).
2. First QoreX send auto-registers the ML-DSA-87 key (~0.09 QOR).

## Step 4 — Build and run our app (~15 min)

```bash
cd ~/workspace/qorechain-build
pnpm install
pnpm build
pnpm dev        # http://localhost:5173 in the browser where QoreX lives
```

In the page: Connect QoreX → approve → Send 1 QOR to self with memo
"Q-Day Receipt #BuildBeforeQDay" → approve in QoreX → copy tx hash →
confirm the inspection card shows code 0, 64-byte classical signature,
4,627-byte ML-DSA-87 signature, `pqc_hybrid_verify` = verified.

Verify independently:

```bash
curl -s https://api-testnet.qore.host/cosmos/tx/v1beta1/txs/<HASH> | jq '.tx_response.code, (.tx_response.events[] | select(.type=="pqc_hybrid_verify"))'
```

Also open https://explore.qore.network (Testnet) and search the hash;
screenshot the quantum-safe verdict for the submission/video.

## Step 5 — Public repo (~10 min, needs XI GitHub)

1. Create a public GitHub repo (e.g. `qday-receipt`) under XI's account.
2. Push this folder (check `.env` and keys are NOT included).
3. Confirm `LICENSE` (MIT) is in the repo root and repo is public.

## Step 6 — Video + featured image (~30 min)

- Record ≤3 min: problem (quantum threat to classical keys) → connect QoreX
  → send hybrid tx → inspection card + explorer verdict. English captions.
- Featured image: screenshot of the inspection card / simple cover graphic.

## Step 7 — Submit on build.qorechain.io (before 06:30 CST)

Fill from `docs/SUBMISSION-DRAFT.md`: project name, Quantum Pass category,
public repo URL, video link, featured image, and **every** testnet address
used (registered QoreX `qor1...` plus any deploy address) under Testnet
addresses → press "Check again" → confirm on-chain integration shows
verified → submit. Screenshot the confirmation.

## Risks / fallbacks

- Faucet rate limit (1 claim/24h/account): one claim is enough (100 QOR).
- QoreX extension not detected: Chromium browser only, unlock + testnet
  switch, reload page.
- If the web app path stalls, fallback is the pure Workshop 1 Hardhat flow in
  `apps/web` (`pnpm window register`, `pnpm window open`,
  `pnpm deploy:testnet`, verify `opened:` hash) — still satisfies Quantum
  Pass, but the hybrid tx must go through QoreX per the FAQ, so prefer the
  web app send as the headline transaction.
