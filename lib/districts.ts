import type { District, DistrictId } from "./types";

/** The five currents of $OCEAN — each agent belongs to one. */
export const DISTRICTS: District[] = [
  { id: "research", name: "Research", hue: 158, blurb: "Discovery, knowledge & content currents." },
  { id: "dev", name: "Engineering", hue: 198, blurb: "Building, testing & automation reef." },
  { id: "crypto", name: "Markets", hue: 44, blurb: "On-chain, trading & market tides." },
  { id: "social", name: "Social", hue: 330, blurb: "Community, messaging & presence shores." },
  { id: "meta", name: "Core", hue: 268, blurb: "Orchestration, memory & meta depths." },
];

export const DISTRICT_BY_ID: Record<DistrictId, District> = Object.fromEntries(
  DISTRICTS.map((d) => [d.id, d])
) as Record<DistrictId, District>;
