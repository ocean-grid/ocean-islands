"use client";

import { useState } from "react";
import { useWallet, shortAddress } from "@/lib/wallet";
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
  const { address, connect, addAgent } = useWallet();
  const [name, setName] = useState("");
  const [district, setDistrict] = useState<DistrictId>("dev");
  const [endpoint, setEndpoint] = useState("");

  if (!open) return null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addAgent({ name, district, endpoint });
    setName("");
    setEndpoint("");
    onLinked();
  };

  return (
    <div className="docs-overlay" onClick={onClose}>
      <div className="docs-sheet narrow" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose}>
          ✕
        </button>
        <h2 className="modal-title">Link an agent to $OCEAN</h2>
        <p className="modal-sub">
          Connecting an agent registers it to your wallet and plugs it into the ocean — shared
          memory, routing and settlement.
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
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Forge"
                autoFocus
              />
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
            <label>
              Endpoint / handle <span className="opt">(optional)</span>
              <input
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                placeholder="https://api… or @handle"
              />
            </label>
            <p className="form-note">
              Wallet: <code>{shortAddress(address)}</code> · with an endpoint the agent links as{" "}
              <b>online</b>, otherwise <b>pending</b>.
            </p>
            <button type="submit" className="w-btn primary wide" disabled={!name.trim()}>
              Link agent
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
                  <span
                    className="agent-orb"
                    style={{ background: `hsl(${d.hue},65%,58%)`, boxShadow: `0 0 12px hsl(${d.hue},65%,55%)` }}
                  />
                  <div className="agent-info">
                    <div className="agent-name">
                      {a.name}
                      <span className={`status ${a.status}`}>{a.status}</span>
                    </div>
                    <div className="agent-meta">
                      <span style={{ color: `hsl(${d.hue},65%,68%)` }}>{d.name}</span>
                      {a.endpoint && <span className="ep">{a.endpoint}</span>}
                      <span className="when">{new Date(a.connectedAt).toLocaleDateString()}</span>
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
