import { NextRequest, NextResponse } from "next/server";
import {
  isProvider,
  isConfigured,
  providerCfg,
  randomState,
  pkcePair,
  popupHtml,
} from "@/lib/server/oauth";

export const runtime = "nodejs";

export async function GET(req: NextRequest, { params }: { params: { provider: string } }) {
  const provider = params.provider;
  const origin = req.nextUrl.origin;

  if (!isProvider(provider)) {
    return new NextResponse("Unknown provider", { status: 404 });
  }
  if (!isConfigured(provider)) {
    return new NextResponse(
      popupHtml(origin, {
        error: `${provider} OAuth is not configured. Add the client id/secret to .env.local (see README).`,
      }),
      { headers: { "Content-Type": "text/html" } }
    );
  }

  const cfg = providerCfg(provider);
  const redirectUri = `${origin}/api/oauth/${provider}/callback`;
  const state = randomState();

  const url = new URL(cfg.authorizeUrl);
  url.searchParams.set("client_id", cfg.clientId!);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("scope", cfg.scope);
  url.searchParams.set("state", state);
  url.searchParams.set("response_type", "code");

  let verifier: string | undefined;
  if (cfg.pkce) {
    const pair = pkcePair();
    verifier = pair.verifier;
    url.searchParams.set("code_challenge", pair.challenge);
    url.searchParams.set("code_challenge_method", "S256");
  }

  const res = NextResponse.redirect(url.toString());
  const cookieOpts = { httpOnly: true, sameSite: "lax" as const, maxAge: 600, path: "/" };
  res.cookies.set(`oa_state_${provider}`, state, cookieOpts);
  if (verifier) res.cookies.set(`oa_verifier_${provider}`, verifier, cookieOpts);
  return res;
}
