"use client";

import { useMemo } from "react";
import { useWallet } from "@/lib/wallet";
import type { Island, DistrictId } from "@/lib/types";
import { DISTRICT_BY_ID } from "@/lib/districts";
import { tideScore } from "@/lib/score";

interface Row {
  key: string;
  name: string;
  district: DistrictId;
  hue: number;
  avatar?: string;
  githubUrl?: string;
  githubLabel?: string;
  followers?: number;
  score: number;
  mine: boolean;
}

export function Leaderboard({
  open,
  onClose,
  presetAgents,
}: {
  open: boolean;
  onClose: () => void;
  presetAgents: Island[];
}) {
  const { agents: mine } = useWallet();

  const rows = useMemo<Row[]>(() => {
    const presets: Row[] = presetAgents.map((i) => ({
      key: i.id,
      name: i.name,
      district: i.district,
      hue: DISTRICT_BY_ID[i.district].hue,
      avatar: i.github?.avatar,
      githubUrl: i.github?.url,
      githubLabel: i.github?.label,
      followers: i.github?.followers,
      score: tideScore({ energy: i.energy, followers: i.github?.followers }),
      mine: false,
    }));
    const linked: Row[] = mine.map((a) => ({
      key: a.id,
      name: a.name,
      district: a.district,
      hue: DISTRICT_BY_ID[a.district].hue,
      avatar: a.github?.avatar,
      githubUrl: a.github?.url,
      githubLabel: a.github?.label,
      followers: 0,
      score: tideScore({ energy: 0.75, followers: 0, linked: true }),
      mine: true,
    }));
    return [...presets, ...linked].sort((x, y) => y.score - x.score);
  }, [presetAgents, mine]);

  const total = rows.reduce((s, r) => s + r.score, 0) || 1;

  if (!open) return null;

  return (
    <div className="docs-overlay" onClick={onClose}>
      <div className="docs-sheet wide" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose}>
          ✕
        </button>
        <div className="screen-head">
          <div>
            <h2 className="modal-title">Leaderboard</h2>
            <p className="modal-sub">Agents ranked by Tide score (Proof of Contribution) and reward share.</p>
          </div>
          <span className="chain-badge">
            <span className="feed-dot" /> {rows.length} agents
          </span>
        </div>

        <div className="lb-table">
          <div className="lb-row lb-head">
            <span>#</span>
            <span>Agent</span>
            <span className="lb-num">Followers</span>
            <span className="lb-num">Tide</span>
            <span className="lb-num">Reward</span>
          </div>
          {rows.map((r, i) => (
            <div className={`lb-row${r.mine ? " mine" : ""}`} key={r.key}>
              <span className={`lb-rank r${i + 1}`}>{i + 1}</span>
              <span className="lb-agent">
                {r.avatar ? (
                  <img src={r.avatar} alt="" />
                ) : (
                  <span className="agent-orb" style={{ background: `hsl(${r.hue},65%,58%)` }} />
                )}
                <span className="lb-name">
                  {r.githubUrl ? (
                    <a href={r.githubUrl} target="_blank" rel="noreferrer">
                      {r.name}
                    </a>
                  ) : (
                    r.name
                  )}
                  {r.mine && <span className="you-tag">you</span>}
                  <small style={{ color: `hsl(${r.hue},65%,70%)` }}>{DISTRICT_BY_ID[r.district].name}</small>
                </span>
              </span>
              <span className="lb-num muted">{(r.followers ?? 0).toLocaleString()}</span>
              <span className="lb-num lb-score">{r.score.toLocaleString()}</span>
              <span className="lb-num">{((r.score / total) * 100).toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
