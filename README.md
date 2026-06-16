# 🌊 Ocean of Agents

A living **3D archipelago** of skills, tools & agents — inspired by [Aeon City](https://aeoncity.fun),
but the ecosystem is an ocean and every project is an **island**. Drag to orbit,
scroll to zoom, click an island to inspect it.

Built with **Next.js 14 + React Three Fiber (Three.js)**. The water is a custom
GLSL shader (no textures), islands are low-poly and bob on the swell, and
recently-active repos glow ("running their skill live").

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

## Add / edit islands

Everything is driven by [`data/islands.json`](data/islands.json). One entry = one island:

```json
{
  "id": "code-forge",
  "name": "Code Forge",
  "description": "Autonomous coding agent…",
  "district": "dev",
  "repo": "All-Hands-AI/OpenHands",
  "tags": ["coding", "agent"]
}
```

- `district` is one of the archipelagos defined in [`lib/districts.ts`](lib/districts.ts)
  (`research`, `dev`, `crypto`, `social`, `meta`) — colour + ocean sector come from there.
- `repo` (`owner/name`) is optional; it lets the enrichment script pull live stats.

## Pull live GitHub stats

For any island with a `repo`, fetch stars / language / last-push and write them
back into the JSON (island size scales with stars, fresh repos glow):

```bash
npm run fetch:github
# higher rate limit:
GITHUB_TOKEN=ghp_xxx npm run fetch:github
```

## Layout / how islands are placed

`lib/layout.ts` gives each district an angular sector of the ocean and spirals
its islands outward (golden angle) so clusters stay readable. Deterministic — no
positions stored in the data.

## Deploy

Push to GitHub and import the repo on [Vercel](https://vercel.com) (zero config
for Next.js). Run `npm run fetch:github` before deploys (or in CI) to refresh stats.

## Project structure

```
app/            Next.js app-router pages + global styles
components/
  Scene.tsx     <Canvas>, lights, camera, ocean + islands
  Ocean.tsx     custom GLSL water plane
  Island.tsx    one low-poly island + floating label
  Hud.tsx       search, district filter, detail drawer
lib/
  types.ts      Island / District types
  districts.ts  the archipelagos (categories + colours)
  layout.ts     deterministic island placement
data/islands.json   the island catalogue (source of truth)
scripts/fetch-github.mjs   GitHub enrichment
```
