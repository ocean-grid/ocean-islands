"use client";

import { useState } from "react";
import { useWallet, shortAddress } from "@/lib/wallet";
import type { AgentGithub } from "@/lib/wallet";
import { verifyGithub, parseX } from "@/lib/verify";
import { DISTRICTS, DISTRICT_BY_ID } from "@/lib/districts";
import type { DistrictId } from "@/lib/types";

/** Top-right wallet bar + the two modals (link agent / connected agents). */
export function WalletUI() {
  const { address, connecting, connect, disconnect, agents } = useWallet();
  const [linkOpen, setLinkOpen] = useState(false);
  const [screenOpen, setScreenOpen] = useState(false);

  return (
    <>
      <div className="wallet-bar">
        {!address ? (
          <button className="w-btn primary" onClick={connect} disabled={connecting}>
            {connecting ? "Connecting…" : "Connect Wallet"}
          </button>
        ) : (
          <>
            <span className="w-chip" title={address}>
              <span className="w-dot" /> {shortAddress(address)}
            </span>
            <button className="w-btn" onClick={() => setLinkOpen(true)}>
              ＋ Link agent
            </button>
            <button className="w-btn" onClick={() => setScreenOpen(true)}>
              ▦ My agents <b>{agents.length}</b>
            </button>
            <button className="w-btn ghost" onClick={disconnect} title="Disconnect">
              ⏏
            </button>
          </>
        )}
      </div>

      <LinkAgentModal
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
        onLinked={() => {
          setLinkOpen(false);
          setScreenOpen(true);
        }}
      />
      <AgentsScreen
        open={screenOpen}
        onClose={() => setScreenOpen(false)}
        onLink={() => {
          setScreenOpen(false);
          setLinkOpen(true);
        }}
      />
    </>
  );
}

function LinkAgentModal({
  open,
  onClose,
  onLinked,
}: {
  open: boolean;
  onClose: () => void;
  onLinked: () => void;
}) {
  const { address, connect, signMessage, addAgent } = useWallet();
  const [name, setName] = useState("");
  const [district, setDistrict] = useState<DistrictId>("dev");
  const [endpoint, setEndpoint] = useState("");

  const [githubInput, setGithubInput] = useState("");
  const [github, setGithub] = useState<AgentGithub | null>(null);
  const [ghChecking, setGhChecking] = useState(false);
  const [ghError, setGhError] = useState<string | null>(null);

  const [xInput, setXInput] = useState("");

  const [signing, setSigning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const x = parseX(xInput);
  const ready = !!name.trim() && !!github && !!x && !!address;

  const reset = () => {
    setName("");
    setEndpoint("");
    setGithubInput("");
    setGithub(null);
    setGhError(null);
    setXInput("");
    setError(null);
  };

  const checkGithub = async () => {
    setGhChecking(true);
    setGhError(null);
    setGithub(null);
    try {
      setGithub(await verifyGithub(githubInput));
    } catch (e) {
      setGhError(e instanceof Error ? e.message : "Verification failed.");
    } finally {
      setGhChecking(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready || !github || !x || !address) return;
    setSigning(true);
    setError(null);
    try {
      const nonce = Date.now();
      const message = [
        "$OCEAN — Link agent",
        `Agent: ${name.trim()}`,
        `Current: ${district}`,
        `GitHub: ${github.url}`,
        `X: @${x.handle}`,
        endpoint.trim() ? `Endpoint: ${endpoint.trim()}` : "Endpoint: —",
        `Wallet: ${address}`,
        `Nonce: ${nonce}`,
      ].join("\n");
      const signature = await signMessage(message);
      addAgent({ name, district, endpoint, github, x, verified: true, signature });
      reset();
      onLinked();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signature rejected.");
    } finally {
      setSigning(false);
    }
  };

  return (
    <div className="docs-overlay" onClick={onClose}>
      <div className="docs-sheet narrow" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose}>
          ✕
        </button>
        <h2 className="modal-title">Link an agent to $OCEAN</h2>
        <p className="modal-sub">
          Link your <b>GitHub</b> and <b>X</b>, then <b>sign with your wallet</b> to verify
          ownership. No signature, no link.
        </p>

        {!address ? (
          <div className="connect-first">
            <p>Connect your wallet first to link an agent.</p>
            <button className="w-btn primary" onClick={connect}>
              Connect Wallet
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="link-form">
            <label>
              Agent name
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Forge" autoFocus />
            </label>

            <label>
              Current
              <select value={district} onChange={(e) => setDistrict(e.target.value as DistrictId)}>
                {DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>

            {/* GitHub — verified via API */}
            <label>
              GitHub <span className="req">required · verified</span>
              <div className="verify-row">
                <input
                  value={githubInput}
                  onChange={(e) => {
                    setGithubInput(e.target.value);
                    setGithub(null);
                    setGhError(null);
                  }}
                  placeholder="owner/repo or username"
                />
                <button
                  type="button"
                  className="w-btn"
                  onClick={checkGithub}
                  disabled={ghChecking || !githubInput.trim()}
                >
                  {ghChecking ? "Checking…" : "Verify"}
                </button>
              </div>
            </label>
            {github && (
              <div className="verified-card">
                {github.avatar && <img src={github.avatar} alt="" />}
                <div>
                  <a href={github.url} target="_blank" rel="noreferrer">
                    {github.label}
                  </a>
                  <div className="vc-meta">
                    {github.kind === "repo" ? `repo · ${github.stars ?? 0}★${github.language ? " · " + github.language : ""}` : "user"}
                  </div>
                </div>
                <span className="vc-ok">✓ verified</span>
              </div>
            )}
            {ghError && <p className="field-error">{ghError}</p>}

            {/* X — handle */}
            <label>
              X (Twitter) <span className="req">required</span>
              <input value={xInput} onChange={(e) => setXInput(e.target.value)} placeholder="@handle or x.com/handle" />
            </label>
            {xInput.trim() !== "" && (
              <p className={x ? "field-ok" : "field-error"}>
                {x ? `→ ${x.url}` : "Invalid X handle."}
              </p>
            )}

            <label>
              Endpoint / handle <span className="opt">(optional)</span>
              <input value={endpoint} onChange={(e) => setEndpoint(e.target.value)} placeholder="https://api… (sets agent online)" />
            </label>

            <p className="form-note">
              Signing as <code>{shortAddress(address)}</code>. Your wallet will pop up a message to
              sign — that proves you own this agent link.
            </p>
            {error && <p className="field-error">{error}</p>}

            <button type="submit" className="w-btn primary wide" disabled={!ready || signing}>
              {signing ? "Waiting for signature…" : "Verify & sign to link"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function AgentsScreen({
  open,
  onClose,
  onLink,
}: {
  open: boolean;
  onClose: () => void;
  onLink: () => void;
}) {
  const { address, agents, removeAgent } = useWallet();
  if (!open) return null;

  return (
    <div className="docs-overlay" onClick={onClose}>
      <div className="docs-sheet" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose}>
          ✕
        </button>
        <div className="screen-head">
          <div>
            <h2 className="modal-title">Connected agents</h2>
            <p className="modal-sub">
              {address ? (
                <>
                  Agents linked to <code>{shortAddress(address)}</code>
                </>
              ) : (
                "Connect a wallet to see linked agents."
              )}
            </p>
          </div>
          <button className="w-btn primary" onClick={onLink}>
            ＋ Link agent
          </button>
        </div>

        {agents.length === 0 ? (
          <div className="empty">
            <div className="empty-ring" />
            <p>No agents linked yet.</p>
            <button className="w-btn" onClick={onLink}>
              Link your first agent
            </button>
          </div>
        ) : (
          <div className="agent-list">
            {agents.map((a) => {
              const d = DISTRICT_BY_ID[a.district];
              return (
                <div className="agent-row" key={a.id}>
                  {a.github.avatar ? (
                    <img className="agent-avatar" src={a.github.avatar} alt="" />
                  ) : (
                    <span className="agent-orb" style={{ background: `hsl(${d.hue},65%,58%)` }} />
                  )}
                  <div className="agent-info">
                    <div className="agent-name">
                      {a.name}
                      {a.verified && <span className="status verified">✓ verified</span>}
                      <span className={`status ${a.status}`}>{a.status}</span>
                    </div>
                    <div className="agent-meta">
                      <span style={{ color: `hsl(${d.hue},65%,68%)` }}>{d.name}</span>
                      <a href={a.github.url} target="_blank" rel="noreferrer">
                        {a.github.label}
                      </a>
                      <a href={a.x.url} target="_blank" rel="noreferrer">
                        @{a.x.handle}
                      </a>
                      {a.endpoint && <span className="ep">{a.endpoint}</span>}
                    </div>
                  </div>
                  <button className="w-btn ghost" onClick={() => removeAgent(a.id)} title="Unlink">
                    ✕
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
