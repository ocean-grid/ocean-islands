import type { Island, PlacedIsland, DistrictId } from "./types";
import { DISTRICTS } from "./districts";

/** stable 0..1 hash from a string id, for per-island variation */
function hash01(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

/**
 * Deterministically place every agent-island around the central $OCEAN core.
 * Each current (district) owns an angular sector; islands within it spiral
 * outward (golden angle) so clusters read as archipelagos, leaving the centre
 * clear for the core they all feed.
 */
export function placeIslands(islands: Island[]): PlacedIsland[] {
  const order: DistrictId[] = DISTRICTS.map((d) => d.id);
  const byDistrict = new Map<DistrictId, Island[]>();
  for (const id of order) byDistrict.set(id, []);
  for (const isl of islands) {
    if (!byDistrict.has(isl.district)) byDistrict.set(isl.district, []);
    byDistrict.get(isl.district)!.push(isl);
  }

  const sectorSpan = (Math.PI * 2) / order.length;
  const placed: PlacedIsland[] = [];

  order.forEach((districtId, sectorIndex) => {
    const group = byDistrict.get(districtId) ?? [];
    const sectorCenter = sectorIndex * sectorSpan;
    const baseRadius = 28; // keep the middle clear for the core

    group.forEach((isl, i) => {
      const seed = hash01(isl.id);
      const t = i + 1;
      const radius = baseRadius + Math.sqrt(t) * 7 + seed * 3;
      const angle =
        sectorCenter +
        (((t * 2.399963) % sectorSpan) - sectorSpan / 2) * 0.75 +
        (seed - 0.5) * 0.18;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      const energy = isl.energy ?? 0.5;
      const scale = 0.85 + energy * 1.25;

      placed.push({ ...isl, position: [x, 0, z], scale, seed });
    });
  });

  return placed;
}

/**
 * Place user-linked agents on an outer ring around the preset archipelago, so
 * a freshly linked agent visibly surfaces as a new island farther out.
 */
export function placeConnected(islands: Island[]): PlacedIsland[] {
  return islands.map((isl, i) => {
    const seed = hash01(isl.id);
    const golden = 2.399963;
    const radius = 58 + Math.sqrt(i + 1) * 5 + seed * 4;
    const angle = (i + 1) * golden + seed * 0.4;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const energy = isl.energy ?? 0.7;
    return { ...isl, position: [x, 0, z], scale: 0.9 + energy * 1.1, seed };
  });
}
