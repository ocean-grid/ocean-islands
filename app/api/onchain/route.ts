import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RPCS = [
  "https://mainnet.base.org",
  "https://base-rpc.publicnode.com",
  "https://base.llamarpc.com",
];
const EXPLORER = "https://basescan.org";

// a few common 4-byte selectors -> neutral operation names (no token wording)
const OPS: Record<string, string> = {
  "0x3593564c": "execute",
  "0x5ae401dc": "multicall",
  "0xac9650d8": "multicall",
  "0x1cff79cd": "execute",
  "0xb61d27f6": "execute",
  "0x6a761202": "execTransaction",
  "0x12514bba": "relay",
  "0x0162e2d0": "commit",
  "0x1fad948c": "handleOps",
  "0x9871efa4": "unlock",
  "0x2cfcc539": "settle",
  "0x252dba42": "aggregate",
};

// token-moving selectors we skip so the feed reads as operations, not transfers
const SKIP = new Set(["0xa9059cbb", "0x095ea7b3", "0x23b872dd", "0x42842e0e", "0xf242432a"]);

async function rpc(url: string, method: string, params: unknown[]) {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    cache: "no-store",
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error.message);
  return j.result;
}

export async function GET() {
  let lastErr = "unknown";
  for (const url of RPCS) {
    try {
      const block = await rpc(url, "eth_getBlockByNumber", ["latest", true]);
      const txs = (block.transactions as Record<string, string>[])
        // commands only: zero value + calldata, excluding token-move selectors
        .filter(
          (t) =>
            t.to &&
            t.input &&
            t.input.length >= 10 &&
            BigInt(t.value || "0x0") === 0n &&
            !SKIP.has(t.input.slice(0, 10))
        )
        .slice(0, 22)
        .map((t) => {
          const selector = t.input.slice(0, 10);
          return {
            hash: t.hash,
            from: t.from,
            to: t.to,
            op: OPS[selector] || "call",
            selector,
            gas: parseInt(t.gas, 16),
          };
        });
      return NextResponse.json({
        block: parseInt(block.number, 16),
        time: parseInt(block.timestamp, 16),
        chain: "base",
        explorer: EXPLORER,
        txs,
      });
    } catch (e) {
      lastErr = e instanceof Error ? e.message : "rpc error";
    }
  }
  return NextResponse.json({ error: `All RPCs failed: ${lastErr}`, txs: [] }, { status: 502 });
}
