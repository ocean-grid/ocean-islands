import { NextResponse } from "next/server";
import roster from "@/data/islands.json";

export const runtime = "nodejs";
export const revalidate = 1800; // cache enriched agents for 30 min

interface RawAgent {
  id: string;
  name: string;
  description: string;
  district: string;
  energy?: number;
  github?: string; // "owner/repo"
  tags?: string[];
}

export async function GET() {
  const token = process.env.GITHUB_TOKEN;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "ocean-islands",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const agents = await Promise.all(
    (roster as RawAgent[]).map(async (a) => {
      let github: { label: string; url: string; avatar?: string; followers?: number } | undefined;
      let x: { handle: string; url: string } | undefined;

      if (a.github) {
        const owner = a.github.split("/")[0];
        github = { label: a.github, url: `https://github.com/${a.github}` };
        try {
          const res = await fetch(`https://api.github.com/users/${owner}`, {
            headers,
            next: { revalidate: 1800 },
          });
          if (res.ok) {
            const d = await res.json();
            github.avatar = d.avatar_url;
            github.followers = d.followers;
            if (d.twitter_username) {
              x = { handle: d.twitter_username, url: `https://x.com/${d.twitter_username}` };
            }
          }
        } catch {
          /* keep the plain github link */
        }
      }

      return {
        id: a.id,
        name: a.name,
        description: a.description,
        district: a.district,
        energy: a.energy,
        tags: a.tags,
        github,
        x,
      };
    })
  );

  return NextResponse.json({ agents });
}
