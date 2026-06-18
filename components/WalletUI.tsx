"use client";

import { useEffect, useState } from "react";
import { useWallet, shortAddress } from "@/lib/wallet";
import { oauthConnect, oauthStatus, type OAuthResult } from "@/lib/oauth";
import { DISTRICTS, DISTRICT_BY_ID } from "@/lib/districts";
import type { DistrictId, Island } from "@/lib/types";
import { NetworkExplorer } from "./NetworkExplorer";
import { ClaimModal } from "./Claim";
import { Leaderboard } from "./Leaderboard";

export function WalletUI({ presetAgents }: { presetAgents: Island[] }) {
  const { address, connecting, connect, disconnect, agents } = useWallet();
  const [linkOpen, setLinkOpen] = useState(false);
  const [screenOpen, setScreenOpen] = useState(false);
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [claimOpen, setClaimOpen] = useState(false);
  const [boardOpen, setBoardOpen] = useState(false);

  return (
    <>
      <div className="wallet-bar">
        <button className="w-btn" onClick={() => setBoardOpen(true)} title="Leaderboard">
          🏆 Ranks
        </button>
        <button className="w-btn" onClick={() => setExplorerOpen(true)} title="Ocean network">
          🌐 Network
        </button>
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
            <button className="w-btn claim" onClick={() => setClaimOpen(true)}>
              💧 Claim
            </button>
            <button className="w-btn ghost" onClick={disconnect} title="Disconnect">
              ⏏
            </button>
          </>
        )}
      </div>

      <NetworkExplorer open={explorerOpen} onClose={() => setExplorerOpen(false)} presetAgents={presetAgents} />
      <Leaderboard open={boardOpen} onClose={() => setBoardOpen(false)} presetAgents={presetAgents} />
      <ClaimModal open={claimOpen} onClose={() => setClaimOpen(false)} />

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

function ProviderConnect({
  label,
  profile,
  configured,
  busy,
  onConnect,
}: {
  label: string;
  profile: OAuthResult | null;
  configured: boolean;
  busy: boolean;
  onConnect: () => void;
}) {
  if (profile) {
    return (
      <div className="verified-card">
        {profile.avatar && <img src={profile.avatar} alt="" />}
        <div>
          <a href={profile.url} target="_blank" rel="noreferrer">
            @{profile.handle}
          </a>
          <div className="vc-meta">{label} · authenticated</div>
        </div>
        <span className="vc-ok">✓ verified</span>
      </div>
    );
  }
  return (
    <div>
      <button type="button" className={`w-btn oauth ${label.toLowerCase()}`} onClick={onConnect} disabled={busy}>
        {busy ? "Authorizing…" : `Connect ${label}`}
      </button>
      {!configured && <span className="cfg-hint">not configured — see README</span>}
    </div>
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

  const [gh, setGh] = useState<OAuthResult | null>(null);
  const [x, setX] = useState<OAuthResult | null>(null);
  const [busy, setBusy] = useState<"github" | "x" | null>(null);
  const [cfg, setCfg] = useState({ github: true, x: true });

  const [signing, setSigning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) oauthStatus().then(setCfg);
  }, [open]);

  if (!open) return null;

  const ready = !!name.trim() && !!gh && !!x && !!address;

  const reset = () => {
    setName("");
    setEndpoint("");
    setGh(null);
    setX(null);
    setError(null);
  };

  const runOauth = async (provider: "github" | "x") => {
    setBusy(provider);
    setError(null);
    try {
      const res = await oauthConnect(provider);
      if (provider === "github") setGh(res);
      else setX(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "OAuth failed.");
    } finally {
      setBusy(null);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready || !gh || !x || !address) return;
    setSigning(true);
    setError(null);
    try {
      const nonce = Date.now();
      const message = [
        "$OCEAN — Link agent",
        `Agent: ${name.trim()}`,
        `Current: ${district}`,
        `GitHub: @${gh.handle} (${gh.url})`,
        `X: @${x.handle} (${x.url})`,
        endpoint.trim() ? `Endpoint: ${endpoint.trim()}` : "Endpoint: —",
        `Wallet: ${address}`,
        `Nonce: ${nonce}`,
      ].join("\n");
      const signature = await signMessage(message);
      addAgent({
        name,
        district,
        endpoint,
        github: { kind: "user", label: gh.handle, url: gh.url, avatar: gh.avatar },
        x: { handle: x.handle, url: x.url },
        verified: true,
        signature,
      });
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
          Sign in with <b>GitHub</b> and <b>X</b> to prove you own them, then <b>sign with your
          wallet</b> to bind the agent. No auth, no signature — no link.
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

            <label>
              GitHub <span className="req">required · OAuth</span>
              <ProviderConnect
                label="GitHub"
                profile={gh}
                configured={cfg.github}
                busy={busy === "github"}
                onConnect={() => runOauth("github")}
              />
            </label>

            <label>
              X (Twitter) <span className="req">required · OAuth</span>
              <ProviderConnect
                label="X"
                profile={x}
                configured={cfg.x}
                busy={busy === "x"}
                onConnect={() => runOauth("x")}
              />
            </label>

            <label>
              Endpoint / handle <span className="opt">(optional)</span>
              <input value={endpoint} onChange={(e) => setEndpoint(e.target.value)} placeholder="https://api… (sets agent online)" />
            </label>

            <p className="form-note">
              Signing as <code>{shortAddress(address)}</code>. Your wallet will pop up a message to
              sign — that binds your verified GitHub + X to this agent.
            </p>
            {error && <p className="field-error">{error}</p>}

            <button type="submit" className="w-btn primary wide" disabled={!ready || signing}>
              {signing ? "Waiting for signature…" : "Sign & link agent"}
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
                  {a.github?.avatar ? (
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
                      {a.github?.url && (
                        <a href={a.github.url} target="_blank" rel="noreferrer">
                          {a.github.label}
                        </a>
                      )}
                      {a.x?.handle && (
                        <a href={a.x.url} target="_blank" rel="noreferrer">
                          @{a.x.handle}
                        </a>
                      )}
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
