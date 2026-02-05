import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function allowedEmails(): Set<string> | null {
  const raw = process.env.APP_ALLOWED_EMAILS;
  if (!raw) return null; // no allowlist => allow any email
  const set = new Set(
    raw
      .split(",")
      .map((s) => normalizeEmail(s))
      .filter(Boolean),
  );
  return set.size ? set : null;
}

export async function POST(req: Request) {
  const { email } = (await req.json().catch(() => ({}))) as { email?: string };
  const e = normalizeEmail(String(email ?? ""));
  if (!e) {
    return NextResponse.json({ ok: false, error: "Email is required." }, { status: 400 });
  }

  const allow = allowedEmails();
  if (allow && !allow.has(e)) {
    return NextResponse.json(
      { ok: false, error: "This email is not allowed." },
      { status: 403 },
    );
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null) ||
    "http://localhost:3000";
  const redirectTo = `${baseUrl.replace(/\/$/, "")}/login/callback`;

  const supabase = await createPublicClient();
  // When allowlist is set, only those emails can sign in; we allow creating user on first
  // sign-in so they don't need to be pre-created in Supabase Dashboard. When no allowlist,
  // we do not auto-create users.
  const allowlistActive = allow !== null;
  const res = await supabase.auth.signInWithOtp({
    email: e,
    options: {
      shouldCreateUser: allowlistActive,
      emailRedirectTo: redirectTo,
    },
  });
  if (res.error) {
    const msg = res.error.message;
    let friendly = msg;
    if (msg === "Error sending magic link email") {
      friendly =
        "We couldn’t send the sign-in email. In Supabase Auth → SMTP, set the Password to a Gmail App Password (from myaccount.google.com/apppasswords), not your normal Gmail password. See AUTH_EMAIL_SETUP.md.";
    }
    return NextResponse.json({ ok: false, error: friendly }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}

