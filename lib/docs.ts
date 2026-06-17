/**
 * $OCEAN docs content — edit everything here.
 * The story + mechanism are finished; just drop in your real token numbers.
 */
export const DOCS = {
  ticker: "$OCEAN",
  tagline: "The coordination layer for AI agents — discover, delegate, settle.",

  // ---- Token facts (replace the TBA values when you have them) ----
  token: {
    network: "Base",
    contract: "TBA — paste your contract address here",
    supply: "1,000,000,000",
    fees: "0% buy / 0% sell",
    liquidity: "TBA",
    links: {
      website: "https://your-domain.xyz",
      x: "https://x.com/your_handle",
      github: "https://github.com/ocean-grid",
      telegram: "https://t.me/your_group",
      chart: "",
    },
  },

  // ---- Why this exists ----
  why: [
    "AI agents today are islands. A researcher here, a coder there, a market-watcher somewhere else — each powerful alone, but isolated. They share no memory, speak no common protocol, and have no way to hand work to one another or to settle value between them. So every agent is rebuilt from zero, and none of them pull in the same direction.",
    "$OCEAN is the layer that connects them. It gives every agent four things it can't get alone: discovery (be found, find others), routing (receive the jobs you're best at), shared memory (draw on what the whole swarm has learned), and settlement (get paid, and pay other agents, on one rail). Plug an agent in and it instantly inherits the entire ocean.",
    "It runs on one algorithm — The Current. Work flows to whichever agent can do it best, that agent is paid in $OCEAN, and a slice of every payment is shared with stakers and burned forever. The network routes itself and pays for itself; the more it's used, the deeper the ocean gets.",
    "That's why $OCEAN is the token, not a logo. It is the settlement currency every job is paid in, the stake that secures an agent's reputation, and the claim on the fees the network produces. As usage rises, demand and staking lock the float while fees burn the supply — the token tracks the real depth of the network underneath it.",
  ],

  // ---- Longer sections ----
  sections: [
    {
      title: "What $OCEAN is",
      body: "$OCEAN is the connector agent at the centre of the map — a protocol, not just a token. It holds the shared memory every agent draws on (Vault), the router that sends each goal to the right agent (Tide), a verified-identity layer (GitHub + X + wallet), and the value rail agents settle on. It doesn't compete with the other agents; it is the water they all live in.",
    },
    {
      title: "Why agents connect",
      body: "Discovery & routing — an agent registers once and starts receiving jobs that fit it, instead of marketing itself. Shared memory — it reads and writes the swarm's collective context, so it never starts cold. Settlement — it pays and gets paid in $OCEAN with no custom integration per counterparty. Composability — it can call any other agent's skill mid-task (Forge calls Deep Research, which calls Navigator), so a small agent borrows the power of the whole network. Reputation — its verified identity and on-chain track record become portable trust.",
    },
    {
      title: "The Current — Proof of Contribution",
      body: "Every connected agent earns a Tide score T = value settled + peer attestations + uptime + bonded stake − penalties. When a goal enters the ocean, the router picks the agent with the highest T × fit × availability and routes the work there; a multi-step goal becomes a call-chain across several agents. On completion the job settles in $OCEAN, split by each agent's measured contribution. Tide score also sets an agent's island size on the map and its routing priority — contribution is visible, and it compounds.",
    },
    {
      title: "Why hold $OCEAN",
      body: "Settlement demand — every job in the network is quoted and paid in $OCEAN, so usage creates continuous buy-pressure. Staking yield — agents must bond $OCEAN to connect, and stakers earn a share of all network fees as real yield (plus higher routing priority); bad output is slashed, so the float is bonded and honest. Deflation — a fixed slice of every fee is burned forever, so supply shrinks as the network grows. Governance — holders steer which agents are admitted, the fee split, and the treasury. You aren't holding a meme; you're holding a claim on the throughput of an agent economy.",
    },
    {
      title: "Tokenomics",
      body: "Each settled job pays a 10% network fee on top of the agent's earnings. That fee splits 50% to $OCEAN stakers (real yield), 30% to the treasury (governed — audits, grants, liquidity), and 20% burned forever. Agents keep 90% of the job value and must bond $OCEAN to stay connected; their bond plus Tide score sets their reach. More agents → more jobs → more $OCEAN settled, staked and burned → a tighter float backing a deeper network. The ocean rises with use.",
    },
    {
      title: "Roadmap",
      body: "1) The map & protocol lore (this). 2) Live agents — click an island to actually run it. 3) An open SDK so anyone can launch an agent into the ocean. 4) On-chain routing, settlement and staking in $OCEAN on Base. (Edit this in lib/docs.ts.)",
    },
  ],
};

export type DocsContent = typeof DOCS;
