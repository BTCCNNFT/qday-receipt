# Submission draft — Q-Day Receipt (Quantum Pass)

**Project name:** Q-Day Receipt

**One-liner:** Connect QoreX, send one hybrid-signed transaction, and get a
receipt that proves the chain verified both your classical and post-quantum
signatures.

**About:**
A quantum computer running Shor's algorithm turns any public secp256k1 key
into its private key. QoreChain answers with hybrid signing: every
transaction carries a classical secp256k1 signature and a post-quantum
ML-DSA-87 signature, and validators check both. Q-Day Receipt makes that
visible. Connect the QoreX wallet on the qorechain-diana testnet, send 1 QOR
to yourself with a memo, and the page reads the transaction back from the
chain: result code, the 64-byte classical signature, the 4,627-byte
ML-DSA-87 signature in the PQCHybridSignature extension, and the chain's own
pqc_hybrid_verify verdict. Paste any testnet transaction hash to inspect it
the same way. It is a receipt for quantum-safe signing that anyone can check
in the explorer.

**How it's made:**
React + TypeScript + Vite. QoreX connection and hybrid signing via
@qorechain/qorex-types (getQorexNative, qorexSignAndBroadcast) on chain
qorechain-diana. Transaction read-back from the public REST endpoint
(api-testnet.qore.host) through a /lcd dev proxy. The official starter was
generated with create-qorechain-dapp and kept in apps/web (see README for the
exact command). Built following the official Workshop 1 / Hybrid Inspector
guides; example apps: github.com/qorechain/build-before-qday.

**Category / level:** Quantum Pass

**Repository:** <PLACEHOLDER: public GitHub URL — fill after push> (MIT licence)

**Video (≤3 min):** <PLACEHOLDER: video link — fill after upload>

**Cover image:** <PLACEHOLDER: cover.png in repo root / upload on form>

**Testnet addresses used:**
- QoreX (registered): qor1kcksk43392fwvhcvzyxfndnyry0gdez0ec3yzu
  (only address used; enter under Testnet addresses, then "Check again")

**Proof transactions (qorechain-diana):**
- PQC key registration:
  10DB9DAF92D5AC293D707A8A42610BD729352040261A6C890FC77895E43CB8C9
- Registration proof (hybrid self-send, memo bbqd-link:hGoshS7pLutt):
  81CBF4979B29A4EC5519E91CC9373971805D1406E8EA9C3B2F6B5B30E63F73F7
  — code 0, pqc_hybrid_verify verified
- Demo (1 QOR self-send, memo "Q-Day Receipt #BuildBeforeQDay"):
  FD4EECFAC724D652E5502CDA7B47D9ED5769D526F9542B15330BF11A568E467A
  — code 0, height 11142030, pqc_hybrid_verify verified

Explorer: https://explore.qore.network (Testnet) → search the hash.
