import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Add it to .env.local (not committed).`,
    );
  }
  return value;
}

function supabaseKey(): string {
  // Prefer service role server-side if provided (not exposed to the browser).
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (service) return service;
  return requiredEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
}

/**
 * Use this for reading visitor (or any) data on the server. It does NOT use
 * cookies, so the service_role key is never overridden by the user's session.
 * Required when RLS is enabled and you need to bypass it for admin reads.
 */
export function createServiceRoleClient() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required for visitor data. Add it in .env.local (Supabase Dashboard → Settings → API → service_role).",
    );
  }
  return createSupabaseClient(
    requiredEnv("NEXT_PUBLIC_SUPABASE_URL"),
    serviceKey,
    { auth: { persistSession: false } },
  );
}

function supabaseAnonKey(): string {
  return requiredEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
}

export async function createClient() {
  // Next.js 15+ returns a Promise from cookies() in Server Components.
  // Older Next versions return the cookie store directly.
  const cookieStore = await (cookies() as unknown as
    | ReturnType<typeof cookies>
    | Promise<ReturnType<typeof cookies>>);

  return createServerClient(
    requiredEnv("NEXT_PUBLIC_SUPABASE_URL"),
    supabaseKey(),
    {
      cookies: {
        getAll() {
          return typeof (cookieStore as any).getAll === "function"
            ? (cookieStore as any).getAll()
            : [];
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              (cookieStore as any).set(name, value, options);
            }
          } catch {
            // Called from a Server Component where setting cookies is not allowed.
          }
        },
      },
    },
  );
}

// Use this for auth flows (OTP) so sessions are issued with anon key.
export async function createPublicClient() {
  const cookieStore = await (cookies() as unknown as
    | ReturnType<typeof cookies>
    | Promise<ReturnType<typeof cookies>>);

  return createServerClient(
    requiredEnv("NEXT_PUBLIC_SUPABASE_URL"),
    supabaseAnonKey(),
    {
      cookies: {
        getAll() {
          return typeof (cookieStore as any).getAll === "function"
            ? (cookieStore as any).getAll()
            : [];
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              (cookieStore as any).set(name, value, options);
            }
          } catch {
            // Called from a Server Component where setting cookies is not allowed.
          }
        },
      },
    },
  );
}

