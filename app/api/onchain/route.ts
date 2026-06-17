import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RPCS = [
  "https://ethereum-rpc.publicnode.com",
  "https://eth.llamarpc.com",
  "https://cloudflare-eth.com",
];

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

function weiToEth(hex: string): string {
  try {
    const v = Number(BigInt(hex)) / 1e18;
    if (v === 0) return "0";
    if (v < 0.0001) return v.toExponential(2);
    return v.toFixed(4).replace(/\.?0+$/, "");
  } catch {
    return "0";
  }
}

export async function GET() {
  let lastErr = "unknown";
  for (const url of RPCS) {
    try {
      const block = await rpc(url, "eth_getBlockByNumber", ["latest", true]);
      const txs = (block.transactions as Record<string, string>[])
        .filter((t) => t.to)
        .slice(0, 20)
        .map((t) => ({
          hash: t.hash,
          from: t.from,
          to: t.to,
          value: weiToEth(t.value),
        }));
      return NextResponse.json({
        block: parseInt(block.number, 16),
        time: parseInt(block.timestamp, 16),
        chain: "ethereum",
        txs,
      });
    } catch (e) {
      lastErr = e instanceof Error ? e.message : "rpc error";
    }
  }
  return NextResponse.json({ error: `All RPCs failed: ${lastErr}`, txs: [] }, { status: 502 });
}
