"use client";

import type { PlacedIsland, DistrictId } from "@/lib/types";
import { DISTRICTS, DISTRICT_BY_ID } from "@/lib/districts";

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
  return (
    <div className="drawer">
      <button className="close" onClick={onClose}>
        ✕
      </button>
      <div
        className="badge"
        style={{ background: `hsla(${d.hue},65%,45%,0.25)`, borderColor: `hsl(${d.hue},65%,58%)` }}
      >
        {d.name} current
      </div>
      <h2>{island.name}</h2>
      <p>{island.description}</p>

      <div className="energy">
        <div className="energy-row">
          <span>energy</span>
          <span>{energyPct}%</span>
        </div>
        <div className="bar">
          <div
            className="fill"
            style={{ width: `${energyPct}%`, background: `hsl(${d.hue},70%,58%)` }}
          />
        </div>
        <p className="feeds">↳ feeding the $OCEAN core</p>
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

      {island.url && (
        <div className="links">
          <a href={island.url} target="_blank" rel="noreferrer">
            Open agent ↗
          </a>
        </div>
      )}
    </div>
  );
}
