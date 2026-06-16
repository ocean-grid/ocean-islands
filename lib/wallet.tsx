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

export interface ConnectedAgent {
  id: string;
  name: string;
  district: DistrictId;
  endpoint?: string;
  status: "online" | "pending";
  connectedAt: number;
}

interface WalletContextValue {
  address: string | null;
  connecting: boolean;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  agents: ConnectedAgent[];
  addAgent: (a: { name: string; district: DistrictId; endpoint?: string }) => void;
  removeAgent: (id: string) => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

const keyFor = (addr: string) => `ocean:agents:${addr.toLowerCase()}`;

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agents, setAgents] = useState<ConnectedAgent[]>([]);

  // restore an already-authorised session (no prompt) + react to account changes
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

  // load this wallet's linked agents whenever the address changes
  useEffect(() => {
    if (!address) {
      setAgents([]);
      return;
    }
    try {
      const raw = localStorage.getItem(keyFor(address));
      setAgents(raw ? (JSON.parse(raw) as ConnectedAgent[]) : []);
    } catch {
      setAgents([]);
    }
  }, [address]);

  const persist = useCallback(
    (next: ConnectedAgent[]) => {
      setAgents(next);
      if (address) {
        try {
          localStorage.setItem(keyFor(address), JSON.stringify(next));
        } catch {
          /* storage full / blocked — ignore */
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

  const addAgent = useCallback<WalletContextValue["addAgent"]>(
    ({ name, district, endpoint }) => {
      const agent: ConnectedAgent = {
        id: `${Date.now().toString(36)}-${Math.floor(performance.now()).toString(36)}`,
        name: name.trim(),
        district,
        endpoint: endpoint?.trim() || undefined,
        status: endpoint?.trim() ? "online" : "pending",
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
    () => ({ address, connecting, error, connect, disconnect, agents, addAgent, removeAgent }),
    [address, connecting, error, connect, disconnect, agents, addAgent, removeAgent]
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
