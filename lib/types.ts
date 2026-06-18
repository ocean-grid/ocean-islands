export type DistrictId =
  | "research"
  | "dev"
  | "crypto"
  | "social"
  | "meta";

export interface District {
  id: DistrictId;
  name: string;
  /** hue used for the island + flow accent, 0-360 */
  hue: number;
  blurb: string;
}

/** An agent of $OCEAN. Each island is one capability that helps build the project. */
export interface Island {
  id: string;
  name: string;
  description: string;
  district: DistrictId;
  /** how active this agent is, 0-1 — drives island size, glow and flow speed */
  energy?: number;
  /** optional in-project link (e.g. /agents/deep-research) */
  url?: string;
  tags?: string[];
  /** true for agents the user linked via wallet (new islands) */
  linked?: boolean;
  /** populated for linked agents so the detail panel can show real links */
  github?: { label: string; url: string; avatar?: string; followers?: number };
  x?: { handle: string; url: string };
  verified?: boolean;
  endpoint?: string;
}

/** An island with its computed world position + per-island variation injected. */
export interface PlacedIsland extends Island {
  position: [number, number, number];
  /** visual radius */
  scale: number;
  /** stable 0-1 random used for shape/rotation variation */
  seed: number;
}
