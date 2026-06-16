import type { AgentGithub } from "./wallet";

/** Strip a github URL / @ down to its path, e.g. "owner/repo" or "owner". */
function normalizeGithub(input: string): string {
  return input
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
    .replace(/^@/, "")
    .replace(/\.git$/, "")
    .replace(/\/+$/, "");
}

/**
 * Verify a GitHub identity against the real API. Accepts "owner/repo",
 * "owner", or a github.com URL. Returns the resolved identity or throws.
 */
export async function verifyGithub(input: string): Promise<AgentGithub> {
  const path = normalizeGithub(input);
  if (!path) throw new Error("Enter a GitHub repo or username.");
  const parts = path.split("/").filter(Boolean);
  const headers = { Accept: "application/vnd.github+json" };

  if (parts.length >= 2) {
    const [owner, repo] = parts;
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers });
    if (res.status === 404) throw new Error(`Repo ${owner}/${repo} not found.`);
    if (res.status === 403) throw new Error("GitHub rate limit hit — try again shortly.");
    if (!res.ok) throw new Error(`GitHub error (${res.status}).`);
    const d = await res.json();
    return {
      kind: "repo",
      label: d.full_name,
      url: d.html_url,
      avatar: d.owner?.avatar_url,
      stars: d.stargazers_count,
      language: d.language ?? undefined,
    };
  }

  const user = parts[0];
  const res = await fetch(`https://api.github.com/users/${user}`, { headers });
  if (res.status === 404) throw new Error(`User @${user} not found.`);
  if (res.status === 403) throw new Error("GitHub rate limit hit — try again shortly.");
  if (!res.ok) throw new Error(`GitHub error (${res.status}).`);
  const d = await res.json();
  return {
    kind: "user",
    label: d.login,
    url: d.html_url,
    avatar: d.avatar_url,
  };
}

/** Normalize + validate an X/Twitter handle. Returns { handle, url } or null. */
export function parseX(input: string): { handle: string; url: string } | null {
  const handle = input
    .trim()
    .replace(/^https?:\/\/(www\.)?(x|twitter)\.com\//i, "")
    .replace(/^@/, "")
    .replace(/\/+$/, "");
  if (!/^[A-Za-z0-9_]{1,15}$/.test(handle)) return null;
  return { handle, url: `https://x.com/${handle}` };
}
