// QoreChain registration manual-proof transaction (diana testnet only).
//
// Self-sends 0.000001 QOR (1 uqor) to the throwaway native address with the
// exact registration memo, hybrid-signed (secp256k1 + ML-DSA-87) via
// @qorechain/sdk. Registers the PQC key first if needed, then verifies the
// landed tx: code 0, memo match, pqc_hybrid_verify event present.
//
// Usage:
//   node scripts/proof-tx.mjs --dry-run   # derive + balance + PQC status only
//   node scripts/proof-tx.mjs             # execute if balance is sufficient
//
// The mnemonic is read from ../../.env (QORE_MNEMONIC, mode 600) and is
// never printed. Testnet funds only; no real money.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  TxClient,
  deriveNativeAccount,
  derivePqcCanonical,
  directSignerFromPrivateKey,
  ensurePqcRegistered,
  fetchPqcStatus,
} from "@qorechain/sdk";

const REST = "https://api-testnet.qore.host";
const RPC = "https://rpc-testnet.qore.host";
const EXPECTED_ADDRESS = "qor1kcksk43392fwvhcvzyxfndnyry0gdez0ec3yzu";
const MEMO = "Q-Day Receipt #BuildBeforeQDay";
const AMOUNT = [{ denom: "uqor", amount: "1000000" }]; // 1 QOR
// Registration (~0.09 QOR) + two tx fees; faucet grants 100 QOR.
const MIN_BALANCE_UQOR = 200_000n; // 0.2 QOR
const dryRun = process.argv.includes("--dry-run");

function loadMnemonic() {
  const envPath = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", ".env");
  const text = readFileSync(envPath, "utf8");
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^QORE_MNEMONIC=(.*)$/);
    if (m) return m[1].trim().replace(/^["']|["']$/g, "");
  }
  throw new Error("QORE_MNEMONIC not found in .env");
}

async function getBalanceUqor(address) {
  const res = await fetch(`${REST}/cosmos/bank/v1beta1/balances/${address}`);
  if (!res.ok) throw new Error(`balance query HTTP ${res.status}`);
  const body = await res.json();
  const coin = (body.balances ?? []).find((b) => b.denom === "uqor");
  return coin ? BigInt(coin.amount) : 0n;
}

async function verifyTx(hash) {
  const res = await fetch(`${REST}/cosmos/tx/v1beta1/txs/${hash}`);
  if (!res.ok) throw new Error(`tx query HTTP ${res.status}`);
  const body = await res.json();
  const txResponse = body.tx_response ?? {};
  const memo = body.tx?.body?.memo ?? null;
  const events = txResponse.events ?? [];
  const hybrid = events.filter((e) => e.type === "pqc_hybrid_verify");
  return {
    hash,
    code: txResponse.code,
    height: txResponse.height,
    memo,
    memoMatches: memo === MEMO,
    hybridVerifyEvents: hybrid.map((e) =>
      Object.fromEntries((e.attributes ?? []).map((a) => [a.key, a.value])),
    ),
  };
}

const mnemonic = loadMnemonic();
const account = await deriveNativeAccount(mnemonic);
if (account.address !== EXPECTED_ADDRESS) {
  throw new Error(
    `derived address ${account.address} != expected ${EXPECTED_ADDRESS}; aborting`,
  );
}
console.log(`address: ${account.address}`);

const balance = await getBalanceUqor(account.address);
console.log(`balance: ${balance} uqor (${Number(balance) / 1e6} QOR)`);

const status = await fetchPqcStatus({ rest: REST, address: account.address });
console.log(`pqc registered: ${status.registered ?? status.found ?? "unknown"}`);

if (dryRun) {
  console.log(
    balance >= MIN_BALANCE_UQOR
      ? "dry-run: balance sufficient, ready to execute"
      : `dry-run: balance insufficient (need >= ${MIN_BALANCE_UQOR} uqor); claim faucet first`,
  );
  process.exit(0);
}

if (balance < MIN_BALANCE_UQOR) {
  console.log(
    `INSUFFICIENT: ${balance} uqor < ${MIN_BALANCE_UQOR} uqor required. ` +
      "Claim the faucet (100 QOR), then re-run: node scripts/proof-tx.mjs",
  );
  process.exit(2);
}

const pqcKeypair = derivePqcCanonical(account.address, mnemonic);
const signer = await directSignerFromPrivateKey(account.privateKey, "qor");
const tx = await TxClient.connect({
  rpcEndpoint: RPC,
  signer,
  pqcKeypair,
  rest: REST,
});

try {
  const reg = await ensurePqcRegistered(tx, {
    pqcKeypair,
    ecdsaPubkey: account.publicKey,
    rest: REST,
  });
  console.log(
    reg.alreadyRegistered
      ? "pqc key: already registered"
      : `pqc key: registered, tx ${reg.txHash}`,
  );

  const result = await tx.bankSend(account.address, AMOUNT, { memo: MEMO });
  console.log(`demo tx hash: ${result.transactionHash}`);
  console.log(`broadcast code: ${result.code}, height: ${result.height}`);

  const verification = await verifyTx(result.transactionHash);
  console.log(JSON.stringify(verification, null, 2));
  if (
    verification.code !== 0 ||
    !verification.memoMatches ||
    verification.hybridVerifyEvents.length === 0
  ) {
    throw new Error("on-chain verification failed");
  }
  console.log("VERIFIED: code 0, memo exact, pqc_hybrid_verify present");
} finally {
  tx.disconnect();
}
