"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import islandsData from "@/data/islands.json";
import type { Island, PlacedIsland, DistrictId } from "@/lib/types";
import { placeIslands } from "@/lib/layout";
import { Hud, DetailDrawer } from "@/components/Hud";
import { DocsButton, DocsPanel } from "@/components/Docs";
import { WalletProvider } from "@/lib/wallet";
import { WalletUI } from "@/components/WalletUI";

// R3F must run in the browser only.
const Scene = dynamic(() => import("@/components/Scene").then((m) => m.Scene), {
  ssr: false,
  loading: () => <div className="loading">charting the ocean…</div>,
});

export default function Page() {
  const placed = useMemo(() => placeIslands(islandsData as Island[]), []);

  const [query, setQuery] = useState("");
  const [activeDistrict, setActiveDistrict] = useState<DistrictId | null>(null);
  const [selected, setSelected] = useState<PlacedIsland | null>(null);
  const [docsOpen, setDocsOpen] = useState(false);

  return (
    <WalletProvider>
      <main className="stage">
        <Scene
          islands={placed}
          activeDistrict={activeDistrict}
          query={query}
          selectedId={selected?.id ?? null}
          onSelect={setSelected}
        />
        <Hud
          total={placed.length}
          query={query}
          setQuery={setQuery}
          activeDistrict={activeDistrict}
          setActiveDistrict={setActiveDistrict}
        />
        <WalletUI />
        <DetailDrawer island={selected} onClose={() => setSelected(null)} />
        <DocsButton onClick={() => setDocsOpen(true)} />
        <DocsPanel open={docsOpen} onClose={() => setDocsOpen(false)} />
      </main>
    </WalletProvider>
  );
}
