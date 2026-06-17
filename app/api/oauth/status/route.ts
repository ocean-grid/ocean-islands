import { NextResponse } from "next/server";
import { isConfigured } from "@/lib/server/oauth";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    github: isConfigured("github"),
    x: isConfigured("x"),
  });
}
