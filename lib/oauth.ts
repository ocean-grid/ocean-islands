"use client";

export interface OAuthResult {
  provider: "github" | "x";
  handle: string;
  url: string;
  avatar?: string;
}

/** Open the OAuth popup for a provider and resolve with the verified profile. */
export function oauthConnect(provider: "github" | "x"): Promise<OAuthResult> {
  return new Promise((resolve, reject) => {
    const w = 600;
    const h = 720;
    const left = window.screenX + (window.outerWidth - w) / 2;
    const top = window.screenY + (window.outerHeight - h) / 2;
    const popup = window.open(
      `/api/oauth/${provider}`,
      "ocean-oauth",
      `width=${w},height=${h},left=${left},top=${top}`
    );
    if (!popup) {
      reject(new Error("Popup blocked — allow popups and retry."));
      return;
    }

    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (!e.data || e.data.source !== "ocean-oauth") return;
      cleanup();
      if (e.data.error) reject(new Error(e.data.error));
      else if (e.data.profile) resolve(e.data.profile as OAuthResult);
      else reject(new Error("No profile returned."));
    };

    const timer = setInterval(() => {
      if (popup.closed) {
        cleanup();
        reject(new Error("Cancelled."));
      }
    }, 500);

    function cleanup() {
      clearInterval(timer);
      window.removeEventListener("message", onMessage);
      try {
        popup?.close();
      } catch {
        /* ignore */
      }
    }

    window.addEventListener("message", onMessage);
  });
}

export async function oauthStatus(): Promise<{ github: boolean; x: boolean }> {
  try {
    const res = await fetch("/api/oauth/status");
    return await res.json();
  } catch {
    return { github: false, x: false };
  }
}
