"use client";

import { useEffect, useState } from "react";
import { useWallet, shortAddress } from "@/lib/wallet";
import { claimableSince, CLAIM_RATE_PER_HOUR } from "@/lib/score";

const fmt = (n: number) =>
  n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function ClaimModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { address, connect, agents, claimedTotal, lastClaimAt, recordClaim, signMessage } = useWallet();
  const [now, setNow] = useState(() => Date.now());
  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justClaimed, setJustClaimed] = useState<number | null>(null);

  // tick so the accrued amount counts up live
  useEffect(() => {
    if (!open) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [open]);

  if (!open) return null;

  const claimable = claimableSince(agents, lastClaimAt, now);
  const ratePerDay = agents.reduce(
    (s, a) => s + CLAIM_RATE_PER_HOUR * 24 * (a.status === "online" ? 1 : 0.5),
    0
  );

  const doClaim = async () => {
    if (claimable < 0.01) return;
    setClaiming(true);
    setError(null);
    try {
      const amount = claimable;
      await signMessage(
        `$OCEAN — Claim rewards\nWallet: ${address}\nAmount: ${fmt(amount)} $OCEAN\nNonce: ${Date.now()}`
      );
      recordClaim(amount);
      setJustClaimed(amount);
      setTimeout(() => setJustClaimed(null), 4000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Claim rejected.");
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div className="docs-overlay" onClick={onClose}>
      <div className="docs-sheet narrow" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose}>
          ✕
        </button>
        <h2 className="modal-title">Claim $OCEAN</h2>
        <p className="modal-sub">
          Your connected agents earn $OCEAN rewards from their contribution to the network. Claim
          accrues live and settles to your wallet.
        </p>

        {!address ? (
          <div className="connect-first">
            <p>Connect your wallet to view and claim rewards.</p>
            <button className="w-btn primary" onClick={connect}>
              Connect Wallet
            </button>
          </div>
        ) : agents.length === 0 ? (
          <div className="connect-first">
            <p>Link an agent to start earning $OCEAN.</p>
          </div>
        ) : (
          <>
            <div className="claim-box">
              <span className="claim-label">Claimable</span>
              <span className="claim-amount">{fmt(claimable)}</span>
              <span className="claim-unit">$OCEAN</span>
            </div>
            <div className="claim-stats">
              <div>
                <span>Earning</span>
                <b>{fmt(ratePerDay)}/day</b>
              </div>
              <div>
                <span>Agents</span>
                <b>{agents.length}</b>
              </div>
              <div>
                <span>Total claimed</span>
                <b>{fmt(claimedTotal)}</b>
              </div>
            </div>

            {justClaimed !== null && (
              <p className="claim-success">✓ Claimed {fmt(justClaimed)} $OCEAN</p>
            )}
            {error && <p className="field-error">{error}</p>}

            <button className="w-btn primary wide" onClick={doClaim} disabled={claiming || claimable < 0.01}>
              {claiming ? "Confirm in wallet…" : `Claim ${fmt(claimable)} $OCEAN`}
            </button>
            <p className="form-note">
              Signing as <code>{shortAddress(address)}</code>. Rewards settle on-chain on Base at the
              $OCEAN token launch.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
