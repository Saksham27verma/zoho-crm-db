import { NextRequest, NextResponse } from "next/server";
import { createMiddlewareSupabaseClient } from "@/lib/supabase/middleware";

const PUBLIC_PATHS = new Set<string>(["/login", "/login/callback"]);

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml"
  ) {
    return NextResponse.next();
  }

  // Allow OTP endpoints before login
  if (pathname.startsWith("/api/auth/")) return NextResponse.next();

  if (PUBLIC_PATHS.has(pathname)) return NextResponse.next();

  // Create a response so Supabase can refresh cookies if needed.
  const res = NextResponse.next();
  const supabase = createMiddlewareSupabaseClient(req, res);

  const { data } = await supabase.auth.getUser();
  if (data?.user) return res;

  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};

