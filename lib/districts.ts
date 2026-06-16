import type { District, DistrictId } from "./types";

/** The "archipelagos" — categories grouped into ocean regions. */
export const DISTRICTS: District[] = [
  { id: "research", name: "Research & Content", hue: 150, blurb: "Knowledge, writing, and discovery isles." },
  { id: "dev", name: "Dev & Code", hue: 205, blurb: "Engineering, tooling, and automation atolls." },
  { id: "crypto", name: "Crypto & Markets", hue: 45, blurb: "On-chain, trading, and market reef." },
  { id: "social", name: "Social", hue: 320, blurb: "Communities, messaging, and presence." },
  { id: "meta", name: "Productivity & Meta", hue: 265, blurb: "Orchestration, memory, and meta-skills." },
];

export const DISTRICT_BY_ID: Record<DistrictId, District> = Object.fromEntries(
  DISTRICTS.map((d) => [d.id, d])
) as Record<DistrictId, District>;
