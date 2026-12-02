# Q-Day Receipt

A small Quantum Pass app for **Build Before Q-Day** (QoreChain Developer Fest):
connect the QoreX wallet on the `qorechain-diana` testnet, send one
hybrid-signed transaction (secp256k1 + ML-DSA-87) through QoreX, then read the
transaction back from the chain and show both signatures plus the chain's own
`pqc_hybrid_verify` verdict.

Testnet only. Test QOR has no value. Never use a real wallet or real funds.

## What it does

1. Connect QoreX (`window.qorex.native`, chain id `qorechain-diana`).
2. Send 1 QOR to your own address with a memo, signed by QoreX with both keys
   (`qorexSignAndBroadcast` from `@qorechain/qorex-types`).
3. Fetch the transaction from the public REST endpoint (via the Vite `/lcd`
   proxy to `https://api-testnet.qore.host`) and display:
   - result code (0 = success),
   - classical signature size (64 bytes),
   - ML-DSA-87 signature size (4,627 bytes, in the `PQCHybridSignature`
     extension),
   - the `pqc_hybrid_verify` event status (`verified`).
4. Paste any testnet transaction hash to inspect it the same way.

## Run it

Requirements: Node.js 22+, pnpm, a Chromium browser with the QoreX extension
switched to testnet (diana), and testnet QOR from the faucet
(https://dashboard.qorechain.io/faucet, 100 QOR per 24 hours per account).

```bash
pnpm install
pnpm build   # typecheck + production build
pnpm dev     # http://localhost:5173
```

## Generated starter app (create-qorechain-dapp)

The official starter app lives in **`apps/web`**, generated with:

```bash
npx create-qorechain-dapp@latest apps/web -t hardhat --network testnet --package-manager pnpm
```

It is the Hardhat template for the QoreChain EVM testnet (`@qorechain/sdk`,
`@qorechain/evm`, `@cosmjs/stargate`); `pnpm build` and `pnpm typecheck`
pass in that folder.

## On-chain evidence (qorechain-diana testnet)

Throwaway demo account (testnet only, no value):

- Address: `qor1kcksk43392fwvhcvzyxfndnyry0gdez0ec3yzu`
- PQC key registration tx:
  `10DB9DAF92D5AC293D707A8A42610BD729352040261A6C890FC77895E43CB8C9`
- Registration proof tx (hybrid-signed self-send, memo `bbqd-link:hGoshS7pLutt`):
  `81CBF4979B29A4EC5519E91CC9373971805D1406E8EA9C3B2F6B5B30E63F73F7`
  — code 0, `pqc_hybrid_verify` = `verified`
- Demo tx (1 QOR self-send, memo `Q-Day Receipt #BuildBeforeQDay`):
  `FD4EECFAC724D652E5502CDA7B47D9ED5769D526F9542B15330BF11A568E467A`
  — code 0, height 11142030, `pqc_hybrid_verify` = `verified`
  (algorithm_id `dilithium5` / ML-DSA-87)

Verify any of them:

```bash
curl -s https://api-testnet.qore.host/cosmos/tx/v1beta1/txs/<HASH> \
  | jq '.tx_response.code, (.tx_response.events[] | select(.type=="pqc_hybrid_verify"))'
```

or search the hash at https://explore.qore.network (switch to Testnet).
The app itself fetches the demo tx live from `https://api-testnet.qore.host`
on load and shows both signature sizes plus the chain verdict.

## Credits / kits used

- QoreChain official docs and Workshop 1 / Hybrid Inspector tutorial:
  https://docs.qorechain.io/build-before-qday/overview/
- `@qorechain/qorex-types` for QoreX connection and hybrid signing.
- Example apps repository: https://github.com/qorechain/build-before-qday

## Licence

MIT — see `LICENSE`.
