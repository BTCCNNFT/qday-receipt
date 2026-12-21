# AI Usage — Q-Day Receipt

Q-Day Receipt was built with an AI coding assistant working under human
direction for Build Before Q-Day (QoreChain Developer Fest).

## Workflow

- The human entrant chose to enter the Quantum Pass track, owned the
  submission account and wallet approvals, and made the final decisions on
  what was submitted.
- The AI assistant researched the official QoreChain documentation and the
  Hybrid Inspector tutorial, planned the smallest app that proves a
  hybrid-signed (secp256k1 + ML-DSA-87) transaction end to end, and wrote
  the application code, README and demo materials.
- The official starter app in `apps/web` was generated with
  `create-qorechain-dapp` (Hardhat template, testnet) and is credited in the
  README, together with `@qorechain/qorex-types` and the example-apps
  repository.

## Generated work

- App code: QoreX connection, hybrid-signed self-send with memo, transaction
  read-back from the public REST endpoint, and display of both signature
  sizes plus the chain's `pqc_hybrid_verify` verdict.
- Documentation: README, on-chain evidence section, and this file.
- Demo: the 56-second walkthrough video linked from the project page.

## Human contribution and verification

- Direction, entry decisions and submission were the human entrant's.
- Nothing in the app relies on AI output at runtime: signatures are produced
  by the QoreX wallet and verified by the chain itself. The README lists the
  testnet address and transaction hashes so anyone can re-verify the
  `pqc_hybrid_verify = verified` result independently.
- Testnet only; test QOR has no value.
