# Build Before Q-Day — verified rules (checked 2026-12-02 ~18:15 CST)

Official sources only where marked [official]. Items marked [secondary] come
from press/listing summaries of the official site and were NOT confirmed on an
official page we could fetch — re-check on build.qorechain.io before relying
on them. The fest site itself warns: "The rules, prizes and dates are not
final and may still change until the end of the event." [official]

## Deadline — the critical fact

- **Submission deadline: 2 December 2026, 23:59 UTC = 3 December 2026, 07:59
  CST.** [official: docs timeline]
- Registration/building opened 4 November 2026. There is no separate later
  registration deadline in the official docs; registration and submission
  effectively close at the same moment. From 2026-12-02 18:14 CST that leaves
  roughly 13.5 hours to register, build, and submit.
- Submission checks 3–5 Dec; judging + People's Choice vote 6–15 Dec; winners
  and live demo show 16 Dec; prize payouts 17–22 Dec; follow-on QOR grants
  from January 2027. [official]

## Registration

1. Register at https://build.qorechain.io — sign in with GitHub, choose your
   level, connect X and QoreX. [official]
2. Levels: Quantum Pass (newcomer), Intermediate, Advanced, Expert. Level can
   be changed later. [official]
3. Taking part is free; build on testnet; test QOR from the faucet.
   [official]
4. [secondary] Open worldwide, age 18+; one GitHub account per person; every
   team member registers individually; registration complete only after
   GitHub + X + QoreX testnet address are connected. Team sizes: Quantum Pass
   1–2 people.

## What to build (Quantum Pass)

- "Build a small app that sends a hybrid post-quantum transaction and reads it
  back from the chain." Workshop 1 covers exactly this. [official]
- Hybrid signing = secp256k1 + ML-DSA-87 (FIPS 204); validators check both;
  tx carries a `PQCHybridSignature` extension and emits `pqc_hybrid_verify`
  with status `verified`. [official]
- Quantum Pass requires connecting QoreX and sending the hybrid-signed
  transaction through QoreX (even if the project is its own wallet).
  [official FAQ]
- Jurors check use of `create-qorechain-dapp` by hand; a generated app visible
  in the repo (e.g. in `apps/web`) is the safest proof. Name the folder and
  the command in the README. [official FAQ]
- Deploying from a different address than the registered QoreX address is OK,
  but every `qor1` address used must be listed under Testnet addresses on the
  project page, then press "Check again"; unlisted-address transactions do
  not count. [official FAQ]

## Submission requirements

- Public GitHub repository, MIT or Apache-2.0 licence with licence file in the
  repo, public by the deadline. Private repos fail submission checks.
  [official FAQ]
- A video of up to 3 minutes. [official]
- The testnet address(es) the project uses. [official]
- [secondary] Also: README and a featured image.
- Never commit keys, seed phrases, or `.env`. [official]

## Prizes

- Prize pool $20,000 total, plus follow-on grants in QOR from Jan 2027; split
  is on the fest site. [official]
- [secondary] Paid in stablecoin; 61 prizes total, 30 for beginners.
  Quantum Pass: 10 × $150 + 20 × $50 draw. Other categories: Post-Quantum
  dApp $1,500/$750/$500; AI Agents and Encrypted Apps $1,500/$750 each;
  Protocol Builders $3,000/$1,500; Cross-VM TBA. Special awards incl.
  People's Choice, regional (incl. Asia-Pacific $200), Best AI-Native.
- Prizes are NOT paid to the linked QoreX address; winners are asked for a
  payout wallet when prizes are paid. [official FAQ]

## Eligibility / KYC / region

- Fest site: "Global, beginner to expert". [official]
- No KYC, region restriction, or China exclusion found on the official pages
  fetched (homepage + docs overview + Workshop 1 + Hybrid Inspector). The
  full eligibility/judging rules live on the fest site's Rules page, which
  was not fetchable as text — confirm there during registration.
- Judging: jury + community presentation; People's Choice vote 6–15 Dec.
  [official] Detailed scoring criteria not found on fetched official pages.

## Technical facts

- Testnet `qorechain-diana`, EVM chain ID 9800. [official]
- RPC https://rpc-testnet.qore.host · REST https://api-testnet.qore.host ·
  EVM JSON-RPC https://evm-testnet.qore.host · Explorer
  https://explore.qore.network (switch to Testnet). [official]
- Faucet https://dashboard.qorechain.io/faucet (sign-in required), 100 QOR
  per 24 hours per account. First tx registers the ML-DSA-87 key (~0.09 QOR
  one-time; QoreX does it automatically on first send). [official]
- QoreX testnet switch: extension — unlock, tap version number 7 times,
  "Switch to testnet (diana)"; app — Settings → "Use testnet (developers)".
  [official]
- Scaffold command (Workshop 1, Hardhat template):
  `npx create-qorechain-dapp@latest qday-demo -t hardhat --network testnet --package-manager pnpm`
  Guide checked with create-qorechain-dapp 0.14.0; packages include
  `@qorechain/sdk` ^0.14.0, `@qorechain/evm` ^0.14.0, hardhat ^3.21.1,
  viem ^2.47.6. Node.js 22+ and pnpm required. [official]
- Browser app path (Hybrid Inspector): `@qorechain/qorex-types` 0.1.0
  (pinned), `getQorexNative()` + `qorexSignAndBroadcast(...)`; REST reads via
  a `/lcd` dev-server proxy because the public REST service sends no CORS
  headers. [official]
- Example apps: https://github.com/qorechain/build-before-qday
  (folders workshop-1 … workshop-4). [official]

## Sources

- https://build.qorechain.io (fest homepage, fetched 2026-12-02)
- https://docs.qorechain.io/build-before-qday/overview/
- https://docs.qorechain.io/build-before-qday/workshop-1/
- https://docs.qorechain.io/build-before-qday/workshop-1/apps/hybrid-inspector
- [secondary] https://hack123.henryht.sh/en/h/qorechain-build-before-q-day-2026
- [secondary] https://www.einpresswire.com/article-print/959012871/qorechain-s-20-000-developer-fest-enters-mid-hack-challenge-phase
