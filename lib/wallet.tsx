"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { DistrictId } from "./types";

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on?: (event: string, cb: (...args: unknown[]) => void) => void;
      removeListener?: (event: string, cb: (...args: unknown[]) => void) => void;
    };
  }
}

export interface AgentGithub {
  kind: "repo" | "user";
  label: string; // owner/repo or login
  url: string;
  avatar?: string;
  stars?: number;
  language?: string;
}

export interface ConnectedAgent {
  id: string;
  name: string;
  district: DistrictId;
  endpoint?: string;
  github: AgentGithub;
  x: { handle: string; url: string };
  status: "online" | "pending";
  verified: boolean;
  signature?: string;
  connectedAt: number;
}

export interface NewAgentInput {
  name: string;
  district: DistrictId;
  endpoint?: string;
  github: AgentGithub;
  x: { handle: string; url: string };
  verified: boolean;
  signature?: string;
}

interface WalletContextValue {
  address: string | null;
  connecting: boolean;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  signMessage: (message: string) => Promise<string>;
  agents: ConnectedAgent[];
  addAgent: (a: NewAgentInput) => void;
  removeAgent: (id: string) => void;
  claimedTotal: number;
  lastClaimAt: number;
  recordClaim: (amount: number) => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

const keyFor = (addr: string) => `ocean:agents:${addr.toLowerCase()}`;
const claimKeyFor = (addr: string) => `ocean:claim:${addr.toLowerCase()}`;

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agents, setAgents] = useState<ConnectedAgent[]>([]);
  const [claimedTotal, setClaimedTotal] = useState(0);
  const [lastClaimAt, setLastClaimAt] = useState(0);

  useEffect(() => {
    const eth = typeof window !== "undefined" ? window.ethereum : undefined;
    if (!eth) return;
    eth
      .request({ method: "eth_accounts" })
      .then((accs) => {
        const list = accs as string[];
        if (list && list.length) setAddress(list[0]);
      })
      .catch(() => {});

    const onAccounts = (...args: unknown[]) => {
      const list = args[0] as string[];
      setAddress(list && list.length ? list[0] : null);
    };
    eth.on?.("accountsChanged", onAccounts);
    return () => eth.removeListener?.("accountsChanged", onAccounts);
  }, []);

  useEffect(() => {
    if (!address) {
      setAgents([]);
      setClaimedTotal(0);
      setLastClaimAt(0);
      return;
    }
    try {
      const raw = localStorage.getItem(keyFor(address));
      setAgents(raw ? (JSON.parse(raw) as ConnectedAgent[]) : []);
    } catch {
      setAgents([]);
    }
    try {
      const raw = localStorage.getItem(claimKeyFor(address));
      const c = raw ? JSON.parse(raw) : { claimedTotal: 0, lastClaimAt: 0 };
      setClaimedTotal(c.claimedTotal || 0);
      setLastClaimAt(c.lastClaimAt || 0);
    } catch {
      setClaimedTotal(0);
      setLastClaimAt(0);
    }
  }, [address]);

  const recordClaim = useCallback(
    (amount: number) => {
      const total = claimedTotal + amount;
      const at = Date.now();
      setClaimedTotal(total);
      setLastClaimAt(at);
      if (address) {
        try {
          localStorage.setItem(claimKeyFor(address), JSON.stringify({ claimedTotal: total, lastClaimAt: at }));
        } catch {
          /* ignore */
        }
      }
    },
    [address, claimedTotal]
  );

  const persist = useCallback(
    (next: ConnectedAgent[]) => {
      setAgents(next);
      if (address) {
        try {
          localStorage.setItem(keyFor(address), JSON.stringify(next));
        } catch {
          /* ignore */
        }
      }
    },
    [address]
  );

  const connect = useCallback(async () => {
    const eth = typeof window !== "undefined" ? window.ethereum : undefined;
    if (!eth) {
      setError("No EVM wallet found. Install MetaMask, Rabby or Coinbase Wallet.");
      return;
    }
    setConnecting(true);
    setError(null);
    try {
      const accs = (await eth.request({ method: "eth_requestAccounts" })) as string[];
      if (accs && accs.length) setAddress(accs[0]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Connection rejected.");
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => setAddress(null), []);

  const signMessage = useCallback(
    async (message: string) => {
      const eth = typeof window !== "undefined" ? window.ethereum : undefined;
      if (!eth || !address) throw new Error("Wallet not connected.");
      const hex =
        "0x" +
        Array.from(new TextEncoder().encode(message))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
      const sig = (await eth.request({ method: "personal_sign", params: [hex, address] })) as string;
      return sig;
    },
    [address]
  );

  const addAgent = useCallback<WalletContextValue["addAgent"]>(
    (input) => {
      const agent: ConnectedAgent = {
        id: `${Date.now().toString(36)}-${Math.floor(performance.now()).toString(36)}`,
        name: input.name.trim(),
        district: input.district,
        endpoint: input.endpoint?.trim() || undefined,
        github: input.github,
        x: input.x,
        status: input.endpoint?.trim() ? "online" : "pending",
        verified: input.verified,
        signature: input.signature,
        connectedAt: Date.now(),
      };
      persist([agent, ...agents]);
    },
    [agents, persist]
  );

  const removeAgent = useCallback(
    (id: string) => persist(agents.filter((a) => a.id !== id)),
    [agents, persist]
  );

  const value = useMemo(
    () => ({
      address,
      connecting,
      error,
      connect,
      disconnect,
      signMessage,
      agents,
      addAgent,
      removeAgent,
      claimedTotal,
      lastClaimAt,
      recordClaim,
    }),
    [
      address,
      connecting,
      error,
      connect,
      disconnect,
      signMessage,
      agents,
      addAgent,
      removeAgent,
      claimedTotal,
      lastClaimAt,
      recordClaim,
    ]
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside <WalletProvider>");
  return ctx;
}

export function shortAddress(addr: string) {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}
