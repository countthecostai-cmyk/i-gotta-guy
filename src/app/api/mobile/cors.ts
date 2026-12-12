import { NextResponse } from "next/server";

/**
 * The iPhone app's screens are bundled in the app and served from
 * capacitor://localhost, so its calls to this site are cross-origin.
 * Only the app's own origins are allowed; no cookies are involved.
 */
const APP_ORIGINS = new Set(["capacitor://localhost", "ionic://localhost", "http://localhost", "http://localhost:5173"]);

export function corsHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type, x-igg-access-token, x-igg-refresh-token",
    "Access-Control-Max-Age": "600",
    Vary: "Origin",
  };
  if (origin && APP_ORIGINS.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

export function preflight(request: Request) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(request.headers.get("origin")) });
}
