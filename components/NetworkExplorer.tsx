"use client";

import { useEffect, useMemo, useState } from "react";
import { useWallet, shortAddress } from "@/lib/wallet";
import islandsData from "@/data/islands.json";
import type { Island } from "@/lib/types";
import { DISTRICT_BY_ID } from "@/lib/districts";

interface Tx {
  hash: string;
  from: string;
  to: string;
  value: string;
}
interface ChainData {
  block: number;
  chain: string;
  txs: Tx[];
}

const shortHash = (h: string) => `${h.slice(0, 10)}…${h.slice(-6)}`;
const shortAddr = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;

export function NetworkExplorer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { address, agents } = useWallet();
  const [data, setData] = useState<ChainData | null>(null);
  const [loading, setLoading] = useState(false);

  // name+colour pool used to frame txs as agent-to-agent connections
  const pool = useMemo(() => {
    const presets = (islandsData as Island[]).map((i) => ({
      name: i.name,
      hue: DISTRICT_BY_ID[i.district].hue,
    }));
    const linked = agents.map((a) => ({ name: a.name, hue: DISTRICT_BY_ID[a.district].hue }));
    return [...linked, ...presets];
  }, [agents]);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    const load = async () => {
      setLoading(true);
      try {
        const r = await fetch("/api/onchain");
        const j = await r.json();
        if (alive && j.txs) setData(j);
      } catch {
        /* ignore */
      } finally {
        if (alive) setLoading(false);
      }
    };
    load();
    const t = setInterval(load, 8000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="docs-overlay" onClick={onClose}>
      <div className="docs-sheet wide" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose}>
          ✕
        </button>

        <div className="screen-head">
          <div>
            <h2 className="modal-title">Ocean network</h2>
            <p className="modal-sub">
              Connected agents and their live on-chain activity.
            </p>
          </div>
          <span className="chain-badge">
            <span className="feed-dot" /> {data ? `Ethereum · #${data.block.toLocaleString()}` : "connecting…"}
          </span>
        </div>

        {/* connected GitHubs */}
        <h3 className="sec-title">Connected GitHubs <b>{agents.length}</b></h3>
        {agents.length === 0 ? (
          <p className="sec-empty">
            {address ? "No GitHub linked yet — link an agent to join the network." : "Connect a wallet and link an agent."}
          </p>
        ) : (
          <div className="gh-grid">
            {agents.map((a) => {
              const d = DISTRICT_BY_ID[a.district];
              return (
                <div className="gh-card" key={a.id}>
                  {a.github?.avatar ? (
                    <img src={a.github.avatar} alt="" />
                  ) : (
                    <span className="agent-orb" style={{ background: `hsl(${d.hue},65%,58%)` }} />
                  )}
                  <div className="gh-body">
                    <div className="gh-name">
                      {a.name}
                      <span className={`status ${a.status}`}>{a.status}</span>
                    </div>
                    <div className="gh-links">
                      {a.github?.url && (
                        <a href={a.github.url} target="_blank" rel="noreferrer">
                          ⌥ {a.github.label}
                        </a>
                      )}
                      {a.x?.handle && (
                        <a href={a.x.url} target="_blank" rel="noreferrer">
                          𝕏 @{a.x.handle}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* on-chain activity */}
        <h3 className="sec-title">
          On-chain activity {loading && <span className="syncing">· syncing</span>}
        </h3>
        <div className="tx-table">
          <div className="tx-row tx-head">
            <span>Connection</span>
            <span>Value</span>
            <span>Tx</span>
          </div>
          {(data?.txs ?? []).map((t, i) => {
            const a = pool[i % Math.max(pool.length, 1)] ?? { name: "Agent", hue: 200 };
            const b = pool[(i + 1) % Math.max(pool.length, 1)] ?? { name: "Core", hue: 190 };
            return (
              <div className="tx-row" key={t.hash}>
                <span className="tx-conn">
                  <span style={{ color: `hsl(${a.hue},70%,68%)` }}>{a.name}</span>
                  <span className="arrow"> ⇄ </span>
                  <span style={{ color: `hsl(${b.hue},70%,68%)` }}>{b.name}</span>
                  <small>
                    {shortAddr(t.from)} → {shortAddr(t.to)}
                  </small>
                </span>
                <span className="tx-val">{t.value} ETH</span>
                <a className="tx-hash" href={`https://etherscan.io/tx/${t.hash}`} target="_blank" rel="noreferrer">
                  {shortHash(t.hash)} ↗
                </a>
              </div>
            );
          })}
          {!data && <p className="sec-empty">Connecting to Ethereum…</p>}
        </div>
      </div>
    </div>
  );
}
