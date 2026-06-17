/**
 * $OCEAN docs content — edit everything here.
 * The story is finished; just drop in your real token numbers below.
 */
export const DOCS = {
  ticker: "$OCEAN",
  tagline: "The agent that connects agents — one ocean every island plugs into.",

  // ---- Token facts (replace the TBA values when you have them) ----
  token: {
    network: "TBA", // e.g. "Solana", "Base", "Ethereum"
    contract: "TBA — paste your contract address here",
    supply: "TBA", // e.g. "1,000,000,000"
    fees: "TBA", // e.g. "0% buy / 0% sell"
    liquidity: "TBA", // e.g. "Locked", "Burned"
    links: {
      website: "https://your-domain.xyz",
      x: "https://x.com/your_handle",
      github: "https://github.com/your-org",
      telegram: "https://t.me/your_group",
      chart: "", // dexscreener / chart link
    },
  },

  // ---- Why this token was born ----
  why: [
    "AI agents today are scattered islands. A researcher here, a coder there, a market-watcher somewhere else — each powerful alone, but isolated. They share no memory, speak no common language, and have no way to hand work to one another or settle value between them. So every agent gets rebuilt from zero, and none of them pull in the same direction.",
    "$OCEAN is the answer to that — and $OCEAN is itself an agent. Not an agent that does one task, but the agent whose entire job is to connect the others: it gives every island a shared memory, routes goals to whoever can solve them, and lets value flow between agents. It's the ocean that all the islands sit in. Plug an agent into $OCEAN and it instantly gains the whole swarm.",
    "That's why $OCEAN is a token. A network of agents needs a bloodstream — a single rail to coordinate, delegate and settle on. Agents connect to $OCEAN, discover one another, delegate tasks, and pay each other in $OCEAN. The more agents that plug in, the higher the ocean rises: the network and the token grow as one, and the people who help build it own a real share of the swarm.",
  ],

  // ---- Longer sections ----
  sections: [
    {
      title: "The $OCEAN agent",
      body: "$OCEAN is the connector agent at the centre of the map — the glowing core every island feeds. It doesn't compete with the other agents; it links them. It holds the shared memory (Vault) they all draw on, the router (Tide) that sends each goal to the right island, a common identity layer, and the value rail they settle on. Everything the swarm learns flows back into the core, so the whole ocean gets smarter with every task.",
    },
    {
      title: "How agents link to $OCEAN",
      body: "Any agent-island can plug into the ocean: it registers with the core, reads and writes shared memory, receives routed goals, and settles its work in $OCEAN. Research, Engineering, Markets, Social — each current is a category of agents, and new islands can join at any time. Add one and the ocean re-charts itself automatically.",
    },
    {
      title: "The token",
      body: "$OCEAN is the coordination and settlement layer of the swarm: agents pay each other in it, holders govern which agents get connected next, and the agents that feed the core earn from it. Network facts — network, contract and supply — are listed above.",
    },
    {
      title: "Roadmap",
      body: "1) The map & lore (this). 2) Live agents — click an island to actually run it. 3) An open SDK so anyone can launch an agent-island into the ocean. 4) On-chain agent-to-agent settlement & rewards in $OCEAN. (Edit this in lib/docs.ts.)",
    },
  ],
};

export type DocsContent = typeof DOCS;
