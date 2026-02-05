import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function allowedEmails(): Set<string> | null {
  const raw = process.env.APP_ALLOWED_EMAILS;
  if (!raw) return null;
  const set = new Set(
    raw
      .split(",")
      .map((s) => normalizeEmail(s))
      .filter(Boolean),
  );
  return set.size ? set : null;
}

export async function POST(req: Request) {
  const { email, code } = (await req.json().catch(() => ({}))) as {
    email?: string;
    code?: string;
  };

  const e = normalizeEmail(String(email ?? ""));
  const c = String(code ?? "").trim();
  if (!e || !c) {
    return NextResponse.json(
      { ok: false, error: "Email and code are required." },
      { status: 400 },
    );
  }

  const allow = allowedEmails();
  if (allow && !allow.has(e)) {
    return NextResponse.json(
      { ok: false, error: "This email is not allowed." },
      { status: 403 },
    );
  }

  const supabase = await createPublicClient();
  const res = await supabase.auth.verifyOtp({ email: e, token: c, type: "email" });
  if (res.error) {
    return NextResponse.json({ ok: false, error: res.error.message }, { status: 400 });
  }

  // Session cookies are set via @supabase/ssr cookie adapter.
  return NextResponse.json({ ok: true });
}

