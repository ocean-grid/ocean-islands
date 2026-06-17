import { NextResponse } from "next/server";
import roster from "@/data/network-agents.json";

export const runtime = "nodejs";
export const revalidate = 1800; // cache enriched roster for 30 min

interface RosterEntry {
  github: string;
  district: string;
}

export async function GET() {
  const token = process.env.GITHUB_TOKEN;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "ocean-islands",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const agents = await Promise.all(
    (roster as RosterEntry[]).map(async (r) => {
      try {
        const res = await fetch(`https://api.github.com/users/${r.github}`, {
          headers,
          next: { revalidate: 1800 },
        });
        if (!res.ok) throw new Error(String(res.status));
        const d = await res.json();
        return {
          login: d.login as string,
          name: (d.name as string) || (d.login as string),
          avatar: d.avatar_url as string,
          url: d.html_url as string,
          followers: d.followers as number,
          type: d.type as string, // "User" | "Organization"
          district: r.district,
        };
      } catch {
        return {
          login: r.github,
          name: r.github,
          avatar: undefined,
          url: `https://github.com/${r.github}`,
          followers: 0,
          type: "User",
          district: r.district,
        };
      }
    })
  );

  return NextResponse.json({ agents });
}
