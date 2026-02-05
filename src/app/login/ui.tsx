"use client";

import { useMemo, useState } from "react";

export function LoginOtpForm({ next, initialError }: { next: string; initialError?: string | null }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);

  const normalizedEmail = useMemo(() => email.trim().toLowerCase(), [email]);

  async function requestOtp() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Failed to send OTP.");
      setStep("code");
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail, code }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Invalid OTP.");
      window.location.href = next.startsWith("/") ? next : "/visitors";
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid OTP.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-5 space-y-4">
      {error ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <div>
        <label className="text-sm font-medium text-zinc-700">Email</label>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200"
          inputMode="email"
          autoComplete="email"
          disabled={loading || step === "code"}
        />
      </div>

      {step === "code" ? (
        <div className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700">
          Check your email and click the sign-in link we sent you. You can also enter a 6-digit OTP
          below if your inbox shows one.
        </div>
      ) : null}
      {step === "code" ? (
        <div>
          <label className="text-sm font-medium text-zinc-700">OTP (optional)</label>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="123456"
            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200"
            inputMode="numeric"
            disabled={loading}
          />
        </div>
      ) : null}

      {step === "email" ? (
        <button
          type="button"
          onClick={requestOtp}
          disabled={loading || !normalizedEmail}
          className="inline-flex h-10 w-full items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-semibold text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Sending…" : "Send sign-in link"}
        </button>
      ) : (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setStep("email");
              setCode("");
              setError(null);
            }}
            disabled={loading}
            className="inline-flex h-10 flex-1 items-center justify-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Back
          </button>
          <button
            type="button"
            onClick={verifyOtp}
            disabled={loading || !code.trim()}
            className="inline-flex h-10 flex-1 items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-semibold text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Verifying…" : "Verify"}
          </button>
        </div>
      )}
    </div>
  );
}

