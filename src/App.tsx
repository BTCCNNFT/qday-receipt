import { useEffect, useState } from "react";
import { getQorexNative, qorexSignAndBroadcast } from "@qorechain/qorex-types";

const CHAIN_ID = "qorechain-diana";
const REST = "https://api-testnet.qore.host";
// Public testnet evidence for this Quantum Pass entry (throwaway account).
const DEMO_ADDRESS = "qor1kcksk43392fwvhcvzyxfndnyry0gdez0ec3yzu";
const DEMO_TX = "FD4EECFAC724D652E5502CDA7B47D9ED5769D526F9542B15330BF11A568E467A";
const PROOF_TX = "81CBF4979B29A4EC5519E91CC9373971805D1406E8EA9C3B2F6B5B30E63F73F7";

// --- Minimal protobuf encoder for cosmos.bank.v1beta1.MsgSend -------------
// QoreX takes the encoded message bytes, so we encode:
//   MsgSend { string from_address = 1; string to_address = 2;
//             repeated Coin amount = 3; }
//   Coin    { string denom = 1; string amount = 2; }
function varint(n: number): number[] {
  const out: number[] = [];
  let v = n;
  while (v > 0x7f) {
    out.push((v & 0x7f) | 0x80);
    v >>>= 7;
  }
  out.push(v);
  return out;
}
function field(fieldNo: number, bytes: Uint8Array): Uint8Array {
  const head = [...varint((fieldNo << 3) | 2), ...varint(bytes.length)];
  const out = new Uint8Array(head.length + bytes.length);
  out.set(head, 0);
  out.set(bytes, head.length);
  return out;
}
const enc = new TextEncoder();
function msgSendBytes(from: string, to: string, uqor: string): Uint8Array {
  const coin = new Uint8Array([
    ...field(1, enc.encode("uqor")),
    ...field(2, enc.encode(uqor)),
  ]);
  return new Uint8Array([
    ...field(1, enc.encode(from)),
    ...field(2, enc.encode(to)),
    ...field(3, coin),
  ]);
}
// --------------------------------------------------------------------------

interface Inspection {
  hash: string;
  code: number;
  height: string | null;
  from: string | null;
  amount: string | null;
  classicalBytes: number | null;
  pqcBytes: number | null;
  verdict: string | null;
  memo: string | null;
}

async function inspectTx(hash: string): Promise<Inspection> {
  // Live read from the public testnet REST endpoint (via the /lcd dev proxy,
  // because api-testnet.qore.host sends no CORS headers).
  const res = await fetch(`/lcd/cosmos/tx/v1beta1/txs/${hash}`);
  if (!res.ok) throw new Error(`Transaction not found on ${CHAIN_ID}`);
  const data = await res.json();
  const tx = data.tx ?? {};
  const ext = [
    ...(tx.body?.extension_options ?? []),
    ...(tx.body?.non_critical_extension_options ?? []),
  ];
  const hyb = ext.find((x: any) => String(x["@type"]).includes("PQCHybridSignature"));
  const verify = (data.tx_response?.events ?? []).filter(
    (e: any) => e.type === "pqc_hybrid_verify",
  );
  const status = verify
    .flatMap((e: any) => e.attributes ?? [])
    .find((a: any) => a.key === "status")?.value;
  const msg = tx.body?.messages?.[0] ?? {};
  const coin = (msg.amount ?? []).find((c: any) => c.denom === "uqor");
  return {
    hash,
    code: data.tx_response?.code ?? -1,
    height: data.tx_response?.height ?? null,
    from: msg.from_address ?? null,
    amount: coin ? `${Number(coin.amount) / 1_000_000} QOR` : null,
    classicalBytes: tx.signatures?.[0] ? atob(tx.signatures[0]).length : null,
    pqcBytes: hyb?.pqc_signature ? atob(hyb.pqc_signature).length : null,
    verdict: status ?? null,
    memo: tx.body?.memo ?? null,
  };
}

export default function App() {
  const [address, setAddress] = useState<string | null>(null);
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("1");
  const [memo, setMemo] = useState("Q-Day Receipt #BuildBeforeQDay");
  const [hashInput, setHashInput] = useState("");
  const [result, setResult] = useState<Inspection | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const tx = new URLSearchParams(location.search).get("tx") ?? DEMO_TX;
    setHashInput(tx);
    inspectTx(tx).then(setResult).catch((e) => setError(String(e.message ?? e)));
  }, []);

  async function connect() {
    setError(null);
    try {
      const native: any = getQorexNative();
      if (!native) throw new Error("QoreX was not found in this page. Install the QoreX extension, switch it to testnet (diana), and reload.");
      await native.enable(CHAIN_ID);
      const key = await native.getKey(CHAIN_ID);
      setAddress(key.bech32Address);
      setTo(key.bech32Address);
    } catch (e: any) {
      setError(String(e?.message ?? e));
    }
  }

  async function send() {
    if (!address) return;
    setBusy(true);
    setError(null);
    try {
      const qor = Number(amount);
      if (!Number.isFinite(qor) || qor <= 0) throw new Error("Enter an amount in QOR, for example 1.");
      const uqor = String(Math.round(qor * 1_000_000));
      const r: any = await qorexSignAndBroadcast({
        chainId: CHAIN_ID,
        messages: [
          {
            typeUrl: "/cosmos.bank.v1beta1.MsgSend",
            value: msgSendBytes(address, to.trim(), uqor),
          },
        ],
        memo,
      } as any);
      const hash = r.txHash ?? r.hash;
      if (!hash) throw new Error(`Broadcast returned no hash: ${JSON.stringify(r)}`);
      setHashInput(hash);
      // Give the block a moment to finalise, then read the proof back.
      await new Promise((res) => setTimeout(res, 4000));
      setResult(await inspectTx(hash));
    } catch (e: any) {
      setError(String(e?.message ?? e));
    } finally {
      setBusy(false);
    }
  }

  async function inspect() {
    setError(null);
    const hash = hashInput.trim();
    if (!/^[0-9a-fA-F]{64}$/.test(hash)) {
      setError("A transaction hash is 64 hex characters.");
      return;
    }
    try {
      setResult(await inspectTx(hash));
    } catch (e: any) {
      setError(String(e?.message ?? e));
    }
  }

  const verified =
    result && result.code === 0 && result.verdict === "verified" && result.pqcBytes === 4627;

  return (
    <main>
      <h1>Q-Day Receipt</h1>
      <p className="sub">
        {CHAIN_ID} (testnet) · one hybrid-signed transaction, read back and proven on chain.
        Test QOR has no value — throwaway account only.
      </p>
      <p className="sub">
        A quantum computer running Shor's algorithm turns any public secp256k1 key into its
        private key. QoreChain answers with hybrid signing: every transaction carries a
        classical secp256k1 signature <em>and</em> a post-quantum ML-DSA-87 signature, and
        validators check both. This page makes that receipt visible — the demo transaction
        below is fetched live from {REST} on load.
      </p>

      <section className="card evidence">
        <h2>On-chain evidence (live)</h2>
        <table>
          <tbody>
            <tr><td>Demo account</td><td className="mono">{DEMO_ADDRESS}</td></tr>
            <tr><td>Demo tx (1 QOR self-send)</td><td className="mono">{DEMO_TX}</td></tr>
            <tr><td>Registration proof tx</td><td className="mono">{PROOF_TX}</td></tr>
          </tbody>
        </table>
        <p className="sub">
          Verify either hash in the explorer: https://explore.qore.network (switch to Testnet),
          or inspect it in step 3 below.
        </p>
      </section>

      <section className="card">
        <h2>1. Connect QoreX</h2>
        {address ? (
          <p className="mono">{address}</p>
        ) : (
          <button onClick={connect}>Connect QoreX</button>
        )}
      </section>

      <section className="card">
        <h2>2. Send a hybrid-signed transaction</h2>
        <label>To (qor1...)</label>
        <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="qor1..." />
        <label>Amount (QOR)</label>
        <input value={amount} onChange={(e) => setAmount(e.target.value)} />
        <label>Memo (public, stored on chain)</label>
        <input value={memo} onChange={(e) => setMemo(e.target.value)} />
        <button onClick={send} disabled={!address || busy}>
          {busy ? "Signing with QoreX…" : "Sign with QoreX and send"}
        </button>
      </section>

      <section className="card">
        <h2>3. Inspect the proof</h2>
        <label>Transaction hash</label>
        <input value={hashInput} onChange={(e) => setHashInput(e.target.value)} placeholder="64 hex characters" />
        <button onClick={inspect}>Inspect</button>
        {result && (
          <table>
            <tbody>
              <tr><td>Hash</td><td className="mono">{result.hash}</td></tr>
              <tr><td>Result code</td><td>{result.code} {result.code === 0 ? "(success)" : ""}</td></tr>
              <tr><td>Block height</td><td>{result.height ?? "—"}</td></tr>
              <tr><td>From</td><td className="mono">{result.from ?? "—"}</td></tr>
              <tr><td>Amount</td><td>{result.amount ?? "—"}</td></tr>
              <tr><td>Classical signature</td><td>{result.classicalBytes ?? "—"} bytes (secp256k1)</td></tr>
              <tr><td>Post-quantum signature</td><td>{result.pqcBytes ?? "—"} bytes (ML-DSA-87, FIPS 204)</td></tr>
              <tr><td>Chain verdict</td><td>pqc_hybrid_verify: {result.verdict ?? "—"}</td></tr>
              <tr><td>Memo</td><td>{result.memo ?? "—"}</td></tr>
            </tbody>
          </table>
        )}
        {verified && <p className="ok">Hybrid-verified on chain. This is your Quantum Pass receipt.</p>}
      </section>

      {error && <p className="err">{error}</p>}
    </main>
  );
}
