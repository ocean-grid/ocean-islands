/** Tide score (Proof of Contribution) — drives leaderboard rank + reward share. */
export function tideScore(o: { energy?: number; followers?: number; linked?: boolean }): number {
  const energy = o.energy ?? 0.6;
  const followers = o.followers ?? 0;
  return Math.round(energy * 1000 + Math.sqrt(followers) * 9 + (o.linked ? 180 : 0));
}

/** $OCEAN rewards accrued per online agent, scaled by status, since a start time. */
export const CLAIM_RATE_PER_HOUR = 18;

export function claimableSince(
  agents: { connectedAt: number; status: "online" | "pending" }[],
  lastClaimAt: number,
  now: number
): number {
  let sum = 0;
  for (const a of agents) {
    const start = Math.max(lastClaimAt || 0, a.connectedAt);
    const hours = Math.max(0, (now - start) / 3_600_000);
    sum += hours * CLAIM_RATE_PER_HOUR * (a.status === "online" ? 1 : 0.5);
  }
  return sum;
}
