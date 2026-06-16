import type { Island, PlacedIsland, DistrictId } from "./types";
import { DISTRICTS } from "./districts";

/**
 * Deterministically place every island in the ocean.
 * Each district owns an angular sector (an "archipelago"); islands within a
 * district spiral outward from that sector's centre so clusters stay readable.
 */
export function placeIslands(islands: Island[]): PlacedIsland[] {
  const order: DistrictId[] = DISTRICTS.map((d) => d.id);
  const byDistrict = new Map<DistrictId, Island[]>();
  for (const id of order) byDistrict.set(id, []);
  for (const isl of islands) {
    if (!byDistrict.has(isl.district)) byDistrict.set(isl.district, []);
    byDistrict.get(isl.district)!.push(isl);
  }

  const sectorCount = order.length;
  const sectorSpan = (Math.PI * 2) / sectorCount;
  const placed: PlacedIsland[] = [];

  order.forEach((districtId, sectorIndex) => {
    const group = byDistrict.get(districtId) ?? [];
    const sectorCenter = sectorIndex * sectorSpan;
    const baseRadius = 22;

    group.forEach((isl, i) => {
      // golden-angle spiral within the sector for an organic archipelago
      const t = i + 1;
      const radius = baseRadius + Math.sqrt(t) * 6;
      const angle =
        sectorCenter + (((t * 2.399963) % sectorSpan) - sectorSpan / 2) * 0.8;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      const stars = isl.stars ?? 0;
      // log scale so a 50k-star repo isn't 1000x a 50-star one
      const scale = 1 + Math.min(2.5, Math.log10(stars + 10) - 1);

      placed.push({ ...isl, position: [x, 0, z], scale });
    });
  });

  return placed;
}
