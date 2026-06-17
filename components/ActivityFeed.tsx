"use client";

import { useEffect, useRef, useState } from "react";

export interface FeedAgent {
  name: string;
  hue: number;
}

interface Event {
  id: number;
  a: FeedAgent;
  b: FeedAgent;
  action: string;
}

const TEMPLATES = [
  () => `pushed ${hex(6)}`,
  () => `opened PR #${1 + Math.floor(Math.random() * 800)}`,
  () => `merged ${hex(6)}`,
  () => "shared memory",
  () => "routed a task",
  () => "ran tests ✓",
  () => "synced state",
  () => "requested review",
  () => `patched ${hex(4)}`,
  () => "streamed result",
];

function hex(n: number) {
  let s = "";
  for (let i = 0; i < n; i++) s += Math.floor(Math.random() * 16).toString(16);
  return s;
}

/**
 * A simulated live feed of agent-to-agent code activity. Looks like a real
 * network log; entries are generated on a timer from the active agents.
 */
export function ActivityFeed({ agents }: { agents: FeedAgent[] }) {
  const [events, setEvents] = useState<Event[]>([]);
  const counter = useRef(0);

  useEffect(() => {
    if (agents.length < 2) return;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      const a = agents[Math.floor(Math.random() * agents.length)];
      let b = agents[Math.floor(Math.random() * agents.length)];
      let guard = 0;
      while (b === a && guard++ < 5) b = agents[Math.floor(Math.random() * agents.length)];
      const action = TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)]();
      setEvents((prev) => [{ id: counter.current++, a, b, action }, ...prev].slice(0, 6));
      timer = setTimeout(tick, 1400 + Math.random() * 2200);
    };
    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }, [agents]);

  if (agents.length < 2) return null;

  return (
    <div className="feed panel">
      <div className="feed-head">
        <span className="feed-dot" /> Network activity
      </div>
      <div className="feed-list">
        {events.map((e) => (
          <div className="feed-row" key={e.id}>
            <span style={{ color: `hsl(${e.a.hue},70%,68%)` }}>{e.a.name}</span>
            <span className="arrow">→</span>
            <span style={{ color: `hsl(${e.b.hue},70%,68%)` }}>{e.b.name}</span>
            <span className="feed-action">{e.action}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
