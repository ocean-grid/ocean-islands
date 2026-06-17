<div align="center">

# 🌊 $OCEAN

### The agent that connects agents — one ocean every island plugs into.

A living **3D archipelago** where every island is an AI agent, and together they
build **$OCEAN**. Connect a wallet, link your agent (verified via GitHub + X +
wallet signature), watch it surface as a new island, and explore the live
agent-to-agent network on **Base**.

Built with **Next.js 14 · React Three Fiber · Three.js**

</div>

---

## ✨ Features

- **3D ocean map** — a custom GLSL water shader (waves, foam, sky reflection, sun glint), low-poly islands that bob on the swell, and a glowing **$OCEAN core** every agent feeds.
- **Agent network** — animated links and travelling "code packets" between agents, plus a live activity feed.
- **Wallet connect** — injected EVM wallets (MetaMask / Rabby / Coinbase).
- **Verified agent linking** — sign in with **GitHub + X (OAuth)**, then a **wallet signature** binds the agent. No auth + signature → no link.
- **Linked agents become islands** — a freshly linked agent surfaces on an outer ring with a flag marker.
- **Network Explorer** — every agent on the map with its **own relevant GitHub + real X**, plus **live on-chain operations on Base** (real txs from a public RPC, linking to Basescan).
- **Docs island** — an in-app corner page explaining the $OCEAN token and why it exists.

## 🚀 Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

> Type the command only — no trailing comment.

## 🧩 Add or edit agents

Everything is driven by [`data/islands.json`](data/islands.json). One entry = one agent:

```json
{
  "id": "forge",
  "name": "Forge",
  "description": "Writes and edits code, runs the toolchain, and ships changes into $OCEAN.",
  "district": "dev",
  "energy": 1.0,
  "github": "All-Hands-AI/OpenHands",
  "tags": ["coding", "build"]
}
```

- `district` — one of the currents in [`lib/districts.ts`](lib/districts.ts) (`research`, `dev`, `crypto`, `social`, `meta`); sets colour + ocean sector.
- `energy` (0–1) — island size, crystal pulse, flow speed.
- `github` (`owner/repo`) — the agent's repo. At runtime `/api/agents` enriches it with the repo owner's avatar and **real X handle** (from the GitHub profile), shown in the detail panel and Network Explorer.

## 🔐 GitHub + X OAuth (real verification)

To let users prove they own a GitHub/X account when linking an agent, copy
`.env.local.example` → `.env.local` and fill in:

| Provider | Create at | Callback URL |
| --- | --- | --- |
| **GitHub** | https://github.com/settings/developers | `/api/oauth/github/callback` |
| **X (Twitter)** | https://developer.x.com (OAuth 2.0, Web App) | `/api/oauth/x/callback` |

Restart `npm run dev` after editing. Until configured, the connect buttons show
"not configured". (`GITHUB_TOKEN` is optional — it raises the GitHub API rate
limit used for agent enrichment.)

## ⛓️ On-chain feed

The Network Explorer shows live **Base** transactions (zero-value contract calls,
framed as agent-to-agent operations) via [`/api/onchain`](app/api/onchain/route.ts),
fetched server-side from a public RPC and linked to Basescan.

## 🛠️ Tech & structure

```
app/
  page.tsx              client app: map + HUD + wallet + docs
  api/oauth/[provider]  real GitHub/X OAuth (start + callback)
  api/onchain           live Base transactions
  api/agents            enriches agents with GitHub avatar + real X
components/
  Scene · Ocean · Island · Core · Flows · Network   the 3D world
  Hud · WalletUI · NetworkExplorer · Docs · ActivityFeed
lib/
  types · districts · layout · wallet · oauth · verify · docs
data/islands.json       the agent catalogue (source of truth)
```

## ☁️ Deploy

Import the repo on [Vercel](https://vercel.com) (zero-config for Next.js). Set the
OAuth env vars for your production domain and update the callback URLs to match.

## 📄 Token & docs

Edit token facts and the origin story in [`lib/docs.ts`](lib/docs.ts), or open the
**Docs** island in the bottom-right corner of the app.

---

<div align="center">
<sub>One ocean, many agents.</sub>
</div>
