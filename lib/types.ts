export type DistrictId =
  | "research"
  | "dev"
  | "crypto"
  | "social"
  | "meta";

export interface District {
  id: DistrictId;
  name: string;
  /** hue used for the island + ocean accent, 0-360 */
  hue: number;
  blurb: string;
}

export interface Island {
  id: string;
  name: string;
  description: string;
  district: DistrictId;
  /** optional external link shown in the detail drawer */
  url?: string;
  /** "owner/name" — used by scripts/fetch-github.mjs to enrich the entry */
  repo?: string;
  tags?: string[];

  // --- fields populated by scripts/fetch-github.mjs (optional) ---
  stars?: number;
  language?: string;
  /** ISO date of last push, for the "living" pulse */
  pushedAt?: string;
}

/** An island with its computed world position injected. */
export interface PlacedIsland extends Island {
  position: [number, number, number];
  /** visual radius derived from stars (or a default) */
  scale: number;
}
