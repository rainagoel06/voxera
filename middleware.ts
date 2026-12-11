import { jwtVerify } from "jose";
import { NextResponse, type NextRequest } from "next/server";

const priv = [
  "/dashboard",
  "/speech-analyzer",
  "/emotion-analysis",
  "/speech-insights",
  "/history",
  "/settings",
];

export async function middleware(req: NextRequest) {
  const p = req.nextUrl.pathname;
  const t = req.cookies.get("vx")?.value;
  let ok = false;
  const secret = process.env.AUTH_SECRET || "voxera-jwt-secret-key-for-local-dev-environment-32bytes";
  if (t)
    try {
      await jwtVerify(t, new TextEncoder().encode(secret));
      ok = true;
    } catch {}

  if (!ok && priv.some((x) => p.startsWith(x))) return NextResponse.redirect(new URL("/login", req.url));
  if (ok && (p === "/login" || p === "/signup")) return NextResponse.redirect(new URL("/dashboard", req.url));
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next|api|favicon.ico).*)"] };
