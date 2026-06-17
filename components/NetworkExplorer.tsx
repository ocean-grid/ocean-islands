"use client";

import { useEffect, useMemo, useState } from "react";
import { useWallet } from "@/lib/wallet";
import type { Island, DistrictId } from "@/lib/types";
import { DISTRICT_BY_ID } from "@/lib/districts";
import { DOCS } from "@/lib/docs";

interface NetAgent {
  key: string;
  name: string;
  district: DistrictId;
  hue: number;
  githubUrl: string;
  githubLabel: string;
  xUrl: string;
  avatar?: string;
  followers?: number;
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
  explorer: string;
  txs: Tx[];
}

const shortHash = (h: string) => `${h.slice(0, 10)}…${h.slice(-6)}`;
const shortAddr = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;

export function NetworkExplorer({
  open,
  onClose,
  presetAgents,
}: {
  open: boolean;
  onClose: () => void;
  presetAgents: Island[];
}) {
  const { agents: mine } = useWallet();
  const [data, setData] = useState<ChainData | null>(null);
  const [loading, setLoading] = useState(false);

  // SAME agents as the map: presets (enriched) + the wallet's linked agents
  const agents = useMemo<NetAgent[]>(() => {
    const presets: NetAgent[] = presetAgents.map((i) => {
      const d = DISTRICT_BY_ID[i.district];
      return {
        key: i.id,
        name: i.name,
        district: i.district,
        hue: d.hue,
        githubUrl: i.github?.url ?? DOCS.token.links.github,
        githubLabel: i.github?.label ?? "$OCEAN",
        xUrl: i.x?.url ?? DOCS.token.links.x,
        avatar: i.github?.avatar,
        status: "online",
      };
    });
    const linked: NetAgent[] = mine.map((a) => {
      const d = DISTRICT_BY_ID[a.district];
      return {
        key: a.id,
        name: a.name,
        district: a.district,
        hue: d.hue,
        githubUrl: a.github?.url ?? DOCS.token.links.github,
        githubLabel: a.github?.label ?? "$OCEAN",
        xUrl: a.x?.url ?? DOCS.token.links.x,
        avatar: a.github?.avatar,
        status: a.status,
      };
    });
    return [...linked, ...presets];
  }, [mine, presetAgents]);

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
  const explorer = data?.explorer ?? "https://basescan.org";

  return (
    <div className="docs-overlay" onClick={onClose}>
      <div className="docs-sheet wide" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose}>
          ✕
        </button>

        <div className="screen-head">
          <div>
            <h2 className="modal-title">Ocean network</h2>
            <p className="modal-sub">Every agent on the map and its live on-chain operations.</p>
          </div>
          <span className="chain-badge">
            <span className="feed-dot" /> {data ? `Base · #${data.block.toLocaleString()}` : "connecting…"}
          </span>
        </div>

        <h3 className="sec-title">
          Connected agents <b>{agents.length}</b>
        </h3>
        <div className="gh-grid">
          {agents.map((a) => (
            <a className="gh-card" key={a.key} href={a.githubUrl} target="_blank" rel="noreferrer">
              {a.avatar ? (
                <img src={a.avatar} alt="" />
              ) : (
                <span className="agent-orb big" style={{ background: `hsl(${a.hue},65%,58%)` }} />
              )}
              <div className="gh-body">
                <div className="gh-name">
                  {a.name}
                  <span className={`status ${a.status}`}>{a.status}</span>
                </div>
                <div className="gh-sub">
                  <span style={{ color: `hsl(${a.hue},65%,70%)` }}>{DISTRICT_BY_ID[a.district]?.name}</span>
                  <span className="muted">⌥ {a.githubLabel}</span>
                </div>
              </div>
            </a>
          ))}
        </div>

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
                  <span style={{ color: `hsl(${a?.hue ?? 200},70%,70%)` }}>{a?.name ?? "agent"}</span>
                  <span className="arrow"> ⇄ </span>
                  <span style={{ color: `hsl(${b?.hue ?? 200},70%,70%)` }}>{b?.name ?? "core"}</span>
                  <small>
                    {shortAddr(t.from)} → {shortAddr(t.to)} · gas {t.gas.toLocaleString()}
                  </small>
                </span>
                <span className="tx-op">
                  <code>{t.op}</code>
                  <small>{t.selector}</small>
                </span>
                <a className="tx-hash" href={`${explorer}/tx/${t.hash}`} target="_blank" rel="noreferrer">
                  {shortHash(t.hash)} ↗
                </a>
              </div>
            );
          })}
          {!data && <p className="sec-empty">Connecting to Base…</p>}
        </div>
      </div>
    </div>
  );
}
