export const dynamic = "force-dynamic";

import { LoginOtpForm } from "./ui";

export default async function LoginPage({
  searchParams,
}: {
  searchParams?: { next?: string; error?: string } | Promise<{ next?: string; error?: string }>;
}) {
  const sp = await Promise.resolve(searchParams);
  const next = sp?.next ?? "/visitors";
  const callbackError = sp?.error ?? null;

  return (
    <div className="mx-auto flex min-h-dvh max-w-md items-center px-4 py-10">
      <div className="w-full rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
        <h1 className="text-lg font-semibold text-zinc-900">Sign in</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Enter your email and we’ll send you a sign-in link. Click the link in that email to access
          the Visitor Database.
        </p>
        <LoginOtpForm next={next} initialError={callbackError} />
        <div className="mt-4 text-xs text-zinc-500">
          Check your inbox (and spam). Email must be enabled in Supabase Auth and in your allowlist.
        </div>
      </div>
    </div>
  );
}

