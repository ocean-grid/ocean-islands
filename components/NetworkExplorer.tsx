"use client";

import { useEffect, useMemo, useState } from "react";
import { useWallet } from "@/lib/wallet";
import { DISTRICT_BY_ID } from "@/lib/districts";
import type { DistrictId } from "@/lib/types";

interface NetAgent {
  login: string;
  name: string;
  avatar?: string;
  url: string;
  followers: number;
  type: string;
  district: string;
  status: "online" | "pending";
}
interface Tx {
  hash: string;
  from: string;
  to: string;
  op: string;
  selector: string;
  gas: number;
}
interface ChainData {
  block: number;
  chain: string;
  txs: Tx[];
}

const shortHash = (h: string) => `${h.slice(0, 10)}…${h.slice(-6)}`;
const shortAddr = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;
const hueOf = (d: string) => DISTRICT_BY_ID[d as DistrictId]?.hue ?? 200;

export function NetworkExplorer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { agents: mine } = useWallet();
  const [roster, setRoster] = useState<NetAgent[]>([]);
  const [data, setData] = useState<ChainData | null>(null);
  const [loading, setLoading] = useState(false);

  // global network agents (connected GitHubs) + this wallet's linked agents
  const agents = useMemo<NetAgent[]>(() => {
    const linked: NetAgent[] = mine
      .filter((a) => a.github?.url)
      .map((a) => ({
        login: a.github!.label,
        name: a.name,
        avatar: a.github!.avatar,
        url: a.github!.url,
        followers: 0,
        type: "User",
        district: a.district,
        status: a.status,
      }));
    // de-dup by login, linked first
    const seen = new Set<string>();
    return [...linked, ...roster].filter((a) => {
      const k = a.login.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [mine, roster]);

  useEffect(() => {
    if (!open) return;
    fetch("/api/network")
      .then((r) => r.json())
      .then((j) => setRoster((j.agents || []).map((a: NetAgent) => ({ ...a, status: "online" }))))
      .catch(() => {});
  }, [open]);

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
            <p className="modal-sub">All agents connected to $OCEAN and their live on-chain operations.</p>
          </div>
          <span className="chain-badge">
            <span className="feed-dot" /> {data ? `Ethereum · #${data.block.toLocaleString()}` : "connecting…"}
          </span>
        </div>

        {/* connected agents (GitHubs) */}
        <h3 className="sec-title">
          Connected agents <b>{agents.length}</b>
        </h3>
        {agents.length === 0 ? (
          <p className="sec-empty">Loading the network…</p>
        ) : (
          <div className="gh-grid">
            {agents.map((a) => {
              const hue = hueOf(a.district);
              return (
                <a className="gh-card" key={a.login} href={a.url} target="_blank" rel="noreferrer">
                  {a.avatar ? (
                    <img src={a.avatar} alt="" />
                  ) : (
                    <span className="agent-orb" style={{ background: `hsl(${hue},65%,58%)` }} />
                  )}
                  <div className="gh-body">
                    <div className="gh-name">
                      {a.name}
                      <span className="status online">{a.status}</span>
                    </div>
                    <div className="gh-sub">
                      <span style={{ color: `hsl(${hue},65%,70%)` }}>⌥ @{a.login}</span>
                      {a.followers > 0 && <span className="muted">{a.followers.toLocaleString()} followers</span>}
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        )}

        {/* live on-chain operations (commands, no value) */}
        <h3 className="sec-title">
          On-chain operations {loading && <span className="syncing">· syncing</span>}
        </h3>
        <div className="tx-table">
          <div className="tx-row tx-head">
            <span>Connection</span>
            <span>Operation</span>
            <span>Tx</span>
          </div>
          {(data?.txs ?? []).map((t, i) => {
            const n = Math.max(agents.length, 1);
            const a = agents[i % n];
            const b = agents[(i + 1) % n];
            return (
              <div className="tx-row" key={t.hash}>
                <span className="tx-conn">
                  <span style={{ color: `hsl(${hueOf(a?.district ?? "dev")},70%,70%)` }}>{a?.login ?? "agent"}</span>
                  <span className="arrow"> ⇄ </span>
                  <span style={{ color: `hsl(${hueOf(b?.district ?? "dev")},70%,70%)` }}>{b?.login ?? "core"}</span>
                  <small>
                    {shortAddr(t.from)} → {shortAddr(t.to)} · gas {t.gas.toLocaleString()}
                  </small>
                </span>
                <span className="tx-op">
                  <code>{t.op}</code>
                  <small>{t.selector}</small>
                </span>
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
