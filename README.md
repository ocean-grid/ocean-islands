# 🌊 $OCEAN

The ocean **is** the project. Every island is an **agent**, and together they
build **$OCEAN** — their energy flows into the glowing core at the centre of the
map. Drag to orbit, scroll to zoom, click an agent-island to inspect it.

Built with **Next.js 14 + React Three Fiber (Three.js)**:

- a custom GLSL ocean (multi-octave waves, foam, sky-fresnel, sun glint)
- layered low-poly islands that bob on the swell, each with an energy crystal
- a central **$OCEAN core** with energy arcs + particles flowing in from every agent
- bloom + vignette post-processing for the glow

## Quick start

```bash
npm install
npm run dev
```

Then open **http://localhost:3000** (type the command only — no trailing comment).

## Add / edit agents

Everything is driven by [`data/islands.json`](data/islands.json). One entry = one agent-island:

```json
{
  "id": "forge",
  "name": "Forge",
  "description": "Writes and edits code, runs the toolchain, and ships changes into $OCEAN.",
  "district": "dev",
  "energy": 1.0,
  "tags": ["coding", "build"]
}
```

- `district` is one of the **currents** in [`lib/districts.ts`](lib/districts.ts)
  (`research`, `dev`, `crypto`, `social`, `meta`) — colour + ocean sector come from there.
- `energy` (0–1) controls island size, crystal pulse, and how fast its flow feeds the core.

## How it's laid out

`lib/layout.ts` gives each current an angular sector of the ocean and spirals its
islands outward (golden angle), leaving the middle clear for the core they feed.
Deterministic — no positions stored in the data.

## Deploy

Push to GitHub and import the repo on [Vercel](https://vercel.com) (zero config for Next.js).

## Project structure

```
app/            Next.js app-router pages + global styles
components/
  Scene.tsx     <Canvas>, lights, sky, post-processing
  Ocean.tsx     custom GLSL water
  Island.tsx    one agent-island
  Core.tsx      the central $OCEAN core
  Flows.tsx     energy arcs + particles flowing to the core
  Hud.tsx       search, current filter, detail drawer
lib/            types, currents, deterministic layout
data/islands.json   the agent catalogue (source of truth)
```
