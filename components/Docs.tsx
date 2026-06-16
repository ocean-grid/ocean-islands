"use client";

import { useState } from "react";
import { DOCS } from "@/lib/docs";

/** Small island pinned to the bottom-right corner — the docs entry point. */
export function DocsButton({ onClick }: { onClick: () => void }) {
  return (
    <button className="docs-island" onClick={onClick} aria-label="Open $OCEAN docs">
      <svg viewBox="0 0 64 64" width="56" height="56">
        {/* water */}
        <ellipse cx="32" cy="50" rx="26" ry="7" fill="#0a3a52" opacity="0.7" />
        {/* island */}
        <path d="M14 48 L24 30 L40 30 L50 48 Z" fill="#0f5e7a" />
        <path d="M24 30 L32 18 L40 30 Z" fill="#1b7e9c" />
        {/* lighthouse */}
        <rect x="29" y="20" width="6" height="14" rx="1" fill="#eafdff" />
        <rect x="29" y="24" width="6" height="3" fill="#3fe9ff" />
        <circle cx="32" cy="18" r="3.4" fill="#3fe9ff">
          <animate attributeName="opacity" values="1;0.4;1" dur="2.4s" repeatCount="indefinite" />
        </circle>
      </svg>
      <span>Docs</span>
    </button>
  );
}

/** Full $OCEAN docs overlay. */
export function DocsPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  if (!open) return null;
  const t = DOCS.token;

  const copyContract = async () => {
    try {
      await navigator.clipboard.writeText(t.contract);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked — ignore */
    }
  };

  return (
    <div className="docs-overlay" onClick={onClose}>
      <div className="docs-sheet" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose}>
          ✕
        </button>

        <div className="docs-hero">
          <h1 className="ticker">{DOCS.ticker}</h1>
          <p className="docs-tagline">{DOCS.tagline}</p>
        </div>

        {/* token facts */}
        <div className="docs-card">
          <h3>Token</h3>
          <div className="facts">
            <Fact label="Ticker" value={DOCS.ticker} />
            <Fact label="Network" value={t.network} />
            <Fact label="Total supply" value={t.supply} />
            <Fact label="Fees" value={t.fees} />
            <Fact label="Liquidity" value={t.liquidity} />
          </div>
          <div className="ca">
            <span className="ca-label">Contract</span>
            <code>{t.contract}</code>
            <button onClick={copyContract}>{copied ? "Copied ✓" : "Copy"}</button>
          </div>
          <div className="docs-links">
            {t.links.website && <a href={t.links.website} target="_blank" rel="noreferrer">Website</a>}
            {t.links.x && <a href={t.links.x} target="_blank" rel="noreferrer">X</a>}
            {t.links.telegram && <a href={t.links.telegram} target="_blank" rel="noreferrer">Telegram</a>}
            {t.links.chart && <a href={t.links.chart} target="_blank" rel="noreferrer">Chart</a>}
          </div>
        </div>

        {/* why it exists */}
        <section className="docs-section">
          <h2>Why $OCEAN was born</h2>
          {DOCS.why.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </section>

        {/* other sections */}
        {DOCS.sections.map((s) => (
          <section key={s.title} className="docs-section">
            <h2>{s.title}</h2>
            <p>{s.body}</p>
          </section>
        ))}

        <footer className="docs-footer">Edit this page in <code>lib/docs.ts</code></footer>
      </div>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="fact">
      <span className="fact-label">{label}</span>
      <span className="fact-value">{value}</span>
    </div>
  );
}
