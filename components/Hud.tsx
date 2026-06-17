"use client";

import type { PlacedIsland, DistrictId } from "@/lib/types";
import { DISTRICTS, DISTRICT_BY_ID } from "@/lib/districts";
import { DOCS } from "@/lib/docs";

interface HudProps {
  total: number;
  query: string;
  setQuery: (q: string) => void;
  activeDistrict: DistrictId | null;
  setActiveDistrict: (d: DistrictId | null) => void;
}

export function Hud({ total, query, setQuery, activeDistrict, setActiveDistrict }: HudProps) {
  return (
    <>
      <div className="panel topleft">
        <h1>
          <span className="ticker">$OCEAN</span>
          <span className="dot" />
        </h1>
        <p className="sub">
          One ocean, many agents — a living archipelago of agents building $OCEAN together.
        </p>
        <input
          className="search"
          placeholder="Search agents…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="districts">
          <button
            className={!activeDistrict ? "chip active" : "chip"}
            onClick={() => setActiveDistrict(null)}
          >
            All ({total})
          </button>
          {DISTRICTS.map((d) => (
            <button
              key={d.id}
              className={activeDistrict === d.id ? "chip active" : "chip"}
              style={{ borderColor: `hsla(${d.hue},70%,60%,0.7)` }}
              onClick={() => setActiveDistrict(activeDistrict === d.id ? null : d.id)}
            >
              <span className="swatch" style={{ background: `hsl(${d.hue},65%,58%)` }} />
              {d.name}
            </button>
          ))}
        </div>
      </div>

      <div className="panel hint bottomcenter">
        drag to orbit · scroll to zoom · click an agent-island
      </div>
    </>
  );
}

interface DrawerProps {
  island: PlacedIsland | null;
  onClose: () => void;
}

export function DetailDrawer({ island, onClose }: DrawerProps) {
  if (!island) return null;
  const d = DISTRICT_BY_ID[island.district];
  const energyPct = Math.round((island.energy ?? 0.5) * 100);

  // linked agents carry their own verified accounts; presets fall back to $OCEAN's
  const githubUrl = island.github?.url ?? DOCS.token.links.github;
  const githubLabel = island.github?.label ?? "$OCEAN on GitHub";
  const xUrl = island.x?.url ?? DOCS.token.links.x;
  const xLabel = island.x?.handle ? `@${island.x.handle}` : "$OCEAN on X";

  return (
    <div className="drawer">
      <button className="close" onClick={onClose}>
        ✕
      </button>

      <div className="drawer-head">
        {island.github?.avatar && <img className="drawer-avatar" src={island.github.avatar} alt="" />}
        <div>
          <div
            className="badge"
            style={{ background: `hsla(${d.hue},65%,45%,0.25)`, borderColor: `hsl(${d.hue},65%,58%)` }}
          >
            {island.linked ? "Linked agent" : `${d.name} current`}
            {island.verified && <span className="badge-verified"> · ✓ verified</span>}
          </div>
          <h2>{island.name}</h2>
        </div>
      </div>

      <p>{island.description}</p>

      <div className="energy">
        <div className="energy-row">
          <span>energy</span>
          <span>{energyPct}%</span>
        </div>
        <div className="bar">
          <div className="fill" style={{ width: `${energyPct}%`, background: `hsl(${d.hue},70%,58%)` }} />
        </div>
        <p className="feeds">↳ feeding the $OCEAN core</p>
      </div>

      {/* clickable identity / links */}
      <div className="id-links">
        <a className="id-link gh" href={githubUrl} target="_blank" rel="noreferrer">
          <span className="id-ic">⌥</span>
          <span className="id-text">
            <b>GitHub</b>
            <small>{githubLabel}</small>
          </span>
          <span className="id-go">↗</span>
        </a>
        <a className="id-link x" href={xUrl} target="_blank" rel="noreferrer">
          <span className="id-ic">𝕏</span>
          <span className="id-text">
            <b>X</b>
            <small>{xLabel}</small>
          </span>
          <span className="id-go">↗</span>
        </a>
        {island.endpoint && (
          <a className="id-link ep" href={island.endpoint} target="_blank" rel="noreferrer">
            <span className="id-ic">⇆</span>
            <span className="id-text">
              <b>Endpoint</b>
              <small>{island.endpoint}</small>
            </span>
            <span className="id-go">↗</span>
          </a>
        )}
      </div>

      {island.tags && (
        <div className="tags">
          {island.tags.map((t) => (
            <span key={t} className="tag">
              #{t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
