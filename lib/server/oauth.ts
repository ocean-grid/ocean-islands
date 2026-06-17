import crypto from "crypto";

export type Provider = "github" | "x";

export interface OAuthProfile {
  provider: Provider;
  handle: string; // github login or x username
  url: string;
  avatar?: string;
}

interface ProviderCfg {
  clientId?: string;
  clientSecret?: string;
  authorizeUrl: string;
  tokenUrl: string;
  scope: string;
  pkce: boolean;
}

export function providerCfg(p: Provider): ProviderCfg {
  if (p === "github") {
    return {
      clientId: process.env.GITHUB_OAUTH_CLIENT_ID,
      clientSecret: process.env.GITHUB_OAUTH_CLIENT_SECRET,
      authorizeUrl: "https://github.com/login/oauth/authorize",
      tokenUrl: "https://github.com/login/oauth/access_token",
      scope: "read:user",
      pkce: false,
    };
  }
  return {
    clientId: process.env.X_OAUTH_CLIENT_ID,
    clientSecret: process.env.X_OAUTH_CLIENT_SECRET,
    authorizeUrl: "https://twitter.com/i/oauth2/authorize",
    tokenUrl: "https://api.twitter.com/2/oauth2/token",
    scope: "users.read tweet.read",
    pkce: true,
  };
}

export function isProvider(p: string): p is Provider {
  return p === "github" || p === "x";
}

export function isConfigured(p: Provider): boolean {
  const c = providerCfg(p);
  return Boolean(c.clientId && c.clientSecret);
}

const b64url = (buf: Buffer) =>
  buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

export const randomState = () => b64url(crypto.randomBytes(16));

export function pkcePair() {
  const verifier = b64url(crypto.randomBytes(32));
  const challenge = b64url(crypto.createHash("sha256").update(verifier).digest());
  return { verifier, challenge };
}

/** Exchange an authorization code for an access token. */
export async function exchangeCode(
  provider: Provider,
  code: string,
  redirectUri: string,
  verifier?: string
): Promise<string> {
  const cfg = providerCfg(provider);

  if (provider === "github") {
    const res = await fetch(cfg.tokenUrl, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: cfg.clientId!,
        client_secret: cfg.clientSecret!,
        code,
        redirect_uri: redirectUri,
      }),
    });
    const d = await res.json();
    if (!d.access_token) throw new Error(d.error_description || "GitHub token exchange failed");
    return d.access_token as string;
  }

  // X (Twitter) OAuth 2.0 PKCE, confidential client
  const basic = Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString("base64");
  const res = await fetch(cfg.tokenUrl, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      code_verifier: verifier || "",
      client_id: cfg.clientId!,
    }),
  });
  const d = await res.json();
  if (!d.access_token) throw new Error(d.error_description || d.error || "X token exchange failed");
  return d.access_token as string;
}

/** Fetch the verified profile with an access token. */
export async function fetchProfile(provider: Provider, token: string): Promise<OAuthProfile> {
  if (provider === "github") {
    const res = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${token}`,
        "User-Agent": "ocean-islands",
        Accept: "application/vnd.github+json",
      },
    });
    if (!res.ok) throw new Error(`GitHub profile fetch failed (${res.status})`);
    const d = await res.json();
    return { provider, handle: d.login, url: d.html_url, avatar: d.avatar_url };
  }

  const res = await fetch("https://api.twitter.com/2/users/me?user.fields=profile_image_url", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`X profile fetch failed (${res.status})`);
  const d = await res.json();
  const u = d.data;
  return { provider, handle: u.username, url: `https://x.com/${u.username}`, avatar: u.profile_image_url };
}

/** HTML that posts the result back to the opener window and closes the popup. */
export function popupHtml(origin: string, payload: unknown): string {
  const json = JSON.stringify({ source: "ocean-oauth", ...(payload as object) }).replace(/</g, "\\u003c");
  return `<!doctype html><meta charset="utf-8"><body style="background:#06283d;color:#eaf6ff;font-family:system-ui;display:grid;place-items:center;height:100vh">
<p>Linking… you can close this window.</p>
<script>
(function(){
  try { window.opener && window.opener.postMessage(${json}, ${JSON.stringify(origin)}); } catch(e){}
  window.close();
})();
</script></body>`;
}
