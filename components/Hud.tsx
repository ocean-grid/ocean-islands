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
          Ocean of Agents <span className="dot" />
        </h1>
        <p className="sub">A living 3D archipelago of skills, tools & agents.</p>
        <input
          className="search"
          placeholder="Search islands…"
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
              style={{ borderColor: `hsla(${d.hue},60%,60%,0.7)` }}
              onClick={() => setActiveDistrict(activeDistrict === d.id ? null : d.id)}
            >
              <span className="swatch" style={{ background: `hsl(${d.hue},55%,55%)` }} />
              {d.name}
            </button>
          ))}
        </div>
      </div>

      <div className="panel hint bottomleft">
        drag to orbit · scroll to zoom · click an island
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
  return (
    <div className="drawer">
      <button className="close" onClick={onClose}>
        ✕
      </button>
      <div className="badge" style={{ background: `hsla(${d.hue},55%,45%,0.25)`, borderColor: `hsl(${d.hue},55%,55%)` }}>
        {d.name}
      </div>
      <h2>{island.name}</h2>
      <p>{island.description}</p>

      <div className="meta">
        {typeof island.stars === "number" && <span>{island.stars.toLocaleString()} ★</span>}
        {island.language && <span>{island.language}</span>}
        {island.pushedAt && <span>pushed {new Date(island.pushedAt).toLocaleDateString()}</span>}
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

      <div className="links">
        {island.repo && (
          <a href={`https://github.com/${island.repo}`} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
        )}
        {island.url && (
          <a href={island.url} target="_blank" rel="noreferrer">
            Open ↗
          </a>
        )}
      </div>
    </div>
  );
}
