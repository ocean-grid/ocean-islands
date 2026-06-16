#!/usr/bin/env node
/**
 * Enrich data/islands.json with live GitHub stats.
 *
 * For every island that has a `repo: "owner/name"`, fetch stars, primary
 * language, and last-push date, then write them back into the JSON. The island
 * list itself stays the source of truth — this only augments it.
 *
 *   node scripts/fetch-github.mjs
 *
 * Set GITHUB_TOKEN in the env to raise the rate limit (60/h -> 5000/h):
 *   GITHUB_TOKEN=ghp_xxx node scripts/fetch-github.mjs
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA = join(__dirname, "..", "data", "islands.json");

const token = process.env.GITHUB_TOKEN;
const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "ocean-islands-fetcher",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

async function fetchRepo(repo) {
  const res = await fetch(`https://api.github.com/repos/${repo}`, { headers });
  if (!res.ok) {
    console.warn(`  ! ${repo}: HTTP ${res.status} (${res.statusText})`);
    return null;
  }
  const d = await res.json();
  return {
    stars: d.stargazers_count,
    language: d.language ?? undefined,
    pushedAt: d.pushed_at ?? undefined,
    description: d.description ?? undefined,
  };
}

async function main() {
  const islands = JSON.parse(await readFile(DATA, "utf8"));
  let updated = 0;

  for (const isl of islands) {
    if (!isl.repo) continue;
    process.stdout.write(`- ${isl.id} (${isl.repo}) ... `);
    const info = await fetchRepo(isl.repo);
    if (info) {
      isl.stars = info.stars;
      isl.language = info.language;
      isl.pushedAt = info.pushedAt;
      // only backfill description if the entry left it blank
      if (!isl.description && info.description) isl.description = info.description;
      updated++;
      console.log(`${info.stars}★ ${info.language ?? ""}`);
    }
  }

  await writeFile(DATA, JSON.stringify(islands, null, 2) + "\n");
  console.log(`\nEnriched ${updated} island(s). Wrote ${DATA}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
