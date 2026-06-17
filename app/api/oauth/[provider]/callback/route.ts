import { NextRequest, NextResponse } from "next/server";
import { isProvider, exchangeCode, fetchProfile, popupHtml } from "@/lib/server/oauth";

export const runtime = "nodejs";

export async function GET(req: NextRequest, { params }: { params: { provider: string } }) {
  const provider = params.provider;
  const origin = req.nextUrl.origin;
  const html = (payload: unknown) =>
    new NextResponse(popupHtml(origin, payload), { headers: { "Content-Type": "text/html" } });

  if (!isProvider(provider)) return new NextResponse("Unknown provider", { status: 404 });

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const cookieState = req.cookies.get(`oa_state_${provider}`)?.value;
  const verifier = req.cookies.get(`oa_verifier_${provider}`)?.value;

  if (!code || !state || !cookieState || state !== cookieState) {
    return html({ error: "Invalid OAuth state — please try again." });
  }

  try {
    const redirectUri = `${origin}/api/oauth/${provider}/callback`;
    const token = await exchangeCode(provider, code, redirectUri, verifier);
    const profile = await fetchProfile(provider, token);
    const res = html({ profile });
    // clear one-time cookies
    res.cookies.set(`oa_state_${provider}`, "", { maxAge: 0, path: "/" });
    res.cookies.set(`oa_verifier_${provider}`, "", { maxAge: 0, path: "/" });
    return res;
  } catch (e) {
    return html({ error: e instanceof Error ? e.message : "OAuth failed." });
  }
}
