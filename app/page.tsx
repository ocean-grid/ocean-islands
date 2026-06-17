"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import rawIslands from "@/data/islands.json";
import type { Island, PlacedIsland, DistrictId } from "@/lib/types";
import { placeIslands, placeConnected } from "@/lib/layout";
import { DISTRICT_BY_ID } from "@/lib/districts";
import { Hud, DetailDrawer } from "@/components/Hud";
import { DocsButton, DocsPanel } from "@/components/Docs";
import { WalletProvider, useWallet } from "@/lib/wallet";
import { WalletUI } from "@/components/WalletUI";
import { ActivityFeed, type FeedAgent } from "@/components/ActivityFeed";

// R3F must run in the browser only.
const Scene = dynamic(() => import("@/components/Scene").then((m) => m.Scene), {
  ssr: false,
  loading: () => <div className="loading">charting the ocean…</div>,
});

export default function Page() {
  return (
    <WalletProvider>
      <OceanApp />
    </WalletProvider>
  );
}

const SEED_AGENTS: Island[] = (rawIslands as unknown as Island[]).map((a) => ({
  ...a,
  github: undefined,
  x: undefined,
}));

function OceanApp() {
  const { agents } = useWallet();

  // preset agents enriched with real GitHub + X (from each repo's owner profile)
  const [presetAgents, setPresetAgents] = useState<Island[]>(SEED_AGENTS);
  useEffect(() => {
    fetch("/api/agents")
      .then((r) => r.json())
      .then((j) => {
        if (j.agents) setPresetAgents(j.agents as Island[]);
      })
      .catch(() => {});
  }, []);

  const presets = useMemo(() => placeIslands(presetAgents), [presetAgents]);

  const connected = useMemo<PlacedIsland[]>(() => {
    const asIslands: Island[] = agents.map((a) => ({
      id: a.id,
      name: a.name,
      description: ["Linked agent", a.github?.label, a.x?.handle ? `@${a.x.handle}` : null]
        .filter(Boolean)
        .join(" · "),
      district: a.district,
      energy: 0.75,
      url: a.github?.url,
      tags: a.endpoint ? ["online"] : ["pending"],
      linked: true,
      github: a.github,
      x: a.x,
      verified: a.verified,
      endpoint: a.endpoint,
    }));
    return placeConnected(asIslands);
  }, [agents]);

  const allIslands = useMemo(() => [...presets, ...connected], [presets, connected]);

  const feedAgents = useMemo<FeedAgent[]>(
    () => allIslands.map((i) => ({ name: i.name, hue: DISTRICT_BY_ID[i.district].hue })),
    [allIslands]
  );

  const [query, setQuery] = useState("");
  const [activeDistrict, setActiveDistrict] = useState<DistrictId | null>(null);
  const [selected, setSelected] = useState<PlacedIsland | null>(null);
  const [docsOpen, setDocsOpen] = useState(false);

  return (
    <main className="stage">
      <Scene
        islands={allIslands}
        activeDistrict={activeDistrict}
        query={query}
        selectedId={selected?.id ?? null}
        onSelect={setSelected}
      />
      <Hud
        total={allIslands.length}
        query={query}
        setQuery={setQuery}
        activeDistrict={activeDistrict}
        setActiveDistrict={setActiveDistrict}
      />
      <WalletUI presetAgents={presetAgents} />
      <ActivityFeed agents={feedAgents} />
      <DetailDrawer island={selected} onClose={() => setSelected(null)} />
      <DocsButton onClick={() => setDocsOpen(true)} />
      <DocsPanel open={docsOpen} onClose={() => setDocsOpen(false)} />
    </main>
  );
}
