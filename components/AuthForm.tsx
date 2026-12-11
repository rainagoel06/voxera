"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

export default function AuthForm({ mode: initialMode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    const verified = searchParams?.get("verified");
    const registered = searchParams?.get("registered");
    const errorParam = searchParams?.get("error");

    if (verified === "1") {
      setMsg("Your email address has been verified! You can now log in below.");
    } else if (registered === "1") {
      setMsg("Account created successfully! Please log in with your credentials.");
    }

    if (errorParam) {
      setErr(decodeURIComponent(errorParam));
    }
  }, [searchParams]);

  const switchTab = (targetMode: "login" | "signup") => {
    setMode(targetMode);
    setErr("");
    setMsg("");
    router.push(targetMode === "login" ? "/login" : "/signup", { scroll: false });
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr("");
    setMsg("");

    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim();
    const pw = String(f.get("password"));
    const name = String(f.get("name") ?? "").trim();

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return setErr("Please enter a valid email address.");
    }
    if (pw.length < 6) {
      return setErr("Password must be at least 6 characters long.");
    }

    if (mode === "signup") {
      if (name.length < 2) return setErr("Please enter your full name.");
      if (pw !== f.get("confirm")) return setErr("Passwords do not match.");
    }

    setBusy(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: pw, name }),
      });
      const j = await res.json();
      if (!res.ok) {
        return setErr(j.error ?? "Something went wrong. Please try again.");
      }
      if (mode === "signup" && j.verify) {
        return setMsg("Verification link sent! Please check your email to verify your account, then log in.");
      }

      window.location.href = "/dashboard";
    } catch {
      setErr("Network error. Please check your internet connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen grid place-items-center p-6 bg-[#f3f1e9] text-[#1a3334] font-sans selection:bg-[#305455]/20 selection:text-[#1a3334]">
      <div className="w-full max-w-md">
        {/* Top Back Navigation */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#566f70] hover:text-[#1a3334] transition-colors group"
          >
            <svg
              className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Back to Voxera</span>
          </Link>

          <Link href="/" className="font-bold text-lg text-[#1a3334] tracking-tight flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-[#305455] inline-block"></span>
            <span className="font-semibold text-base tracking-tight">Voxera</span>
          </Link>
        </div>

        {/* Auth Portal Card Container */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl p-8 sm:p-10 shadow-[0_20px_50px_-15px_rgba(26,51,52,0.1)] border border-[#e5e2d6]">
          {/* Header Title */}
          <div className="text-center mb-7">
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#1a3334] tracking-tight">
              {mode === "login" ? "Welcome Back" : "Create Account"}
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-[#566f70]">
              {mode === "login"
                ? "Sign in to access your speech analysis portal"
                : "Join Voxera for deep speech emotion intelligence"}
            </p>
          </div>

          {/* Segmented Tab Switcher (Log In | Sign Up) */}
          <div className="bg-[#eae7db]/80 p-1 rounded-full flex gap-1 mb-7 border border-[#e0ddcd]">
            <button
              type="button"
              onClick={() => switchTab("login")}
              className={`flex-1 py-2 text-xs font-semibold rounded-full transition-all duration-300 ${
                mode === "login"
                  ? "bg-[#305455] text-white shadow-sm"
                  : "text-[#566f70] hover:text-[#1a3334]"
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => switchTab("signup")}
              className={`flex-1 py-2 text-xs font-semibold rounded-full transition-all duration-300 ${
                mode === "signup"
                  ? "bg-[#305455] text-white shadow-sm"
                  : "text-[#566f70] hover:text-[#1a3334]"
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Auth Form */}
          <form onSubmit={submit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label className="block text-xs font-semibold text-[#1a3334] mb-1.5" htmlFor="name-input">
                  Full Name
                </label>
                <input
                  id="name-input"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Jane Doe"
                  className="w-full px-4 py-3 text-sm rounded-xl bg-[#f9f8f4] border border-[#e5e2d6] text-[#1a3334] placeholder-[#8a9e9e] focus:outline-none focus:ring-2 focus:ring-[#305455]/40 focus:border-[#305455] transition-all"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#1a3334] mb-1.5" htmlFor="email-input">
                Email Address
              </label>
              <input
                id="email-input"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full px-4 py-3 text-sm rounded-xl bg-[#f9f8f4] border border-[#e5e2d6] text-[#1a3334] placeholder-[#8a9e9e] focus:outline-none focus:ring-2 focus:ring-[#305455]/40 focus:border-[#305455] transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1a3334] mb-1.5" htmlFor="password-input">
                Password
              </label>
              <div className="relative">
                <input
                  id="password-input"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 text-sm rounded-xl bg-[#f9f8f4] border border-[#e5e2d6] text-[#1a3334] placeholder-[#8a9e9e] focus:outline-none focus:ring-2 focus:ring-[#305455]/40 focus:border-[#305455] transition-all pr-11"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#566f70] hover:text-[#1a3334] p-1.5 transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858-5.908a10.05 10.05 0 014.122-.963c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21M3 3l18 18" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {mode === "signup" && (
              <div>
                <label className="block text-xs font-semibold text-[#1a3334] mb-1.5" htmlFor="confirm-input">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="confirm-input"
                    name="confirm"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    className="w-full px-4 py-3 text-sm rounded-xl bg-[#f9f8f4] border border-[#e5e2d6] text-[#1a3334] placeholder-[#8a9e9e] focus:outline-none focus:ring-2 focus:ring-[#305455]/40 focus:border-[#305455] transition-all pr-11"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#566f70] hover:text-[#1a3334] p-1.5 transition-colors"
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    title={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    {showConfirmPassword ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858-5.908a10.05 10.05 0 014.122-.963c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21M3 3l18 18" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Error & Info Alerts */}
            {err && (
              <div role="alert" className="text-xs text-red-700 bg-red-50 p-3 rounded-xl border border-red-200 flex items-center gap-2">
                <svg className="w-4 h-4 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{err}</span>
              </div>
            )}

            {msg && (
              <div className="text-xs text-[#305455] bg-[#d8e7e5]/60 p-3 rounded-xl border border-[#305455]/20 flex items-center gap-2">
                <svg className="w-4 h-4 text-[#305455] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{msg}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3.5 mt-2 bg-[#305455] hover:bg-[#234142] text-white rounded-full font-semibold text-sm transition-all shadow-md shadow-[#305455]/20 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {busy ? (
                <>
                  <svg className="animate-spin w-4 h-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Processing...</span>
                </>
              ) : mode === "login" ? (
                "Log In to Portal"
              ) : (
                "Create Voxera Account"
              )}
            </button>
          </form>

          {/* Mode Switcher Link at Bottom */}
          <div className="mt-6 pt-5 border-t border-[#e5e2d6]/70 text-center text-xs text-[#566f70]">
            {mode === "login" ? (
              <p>
                Don&apos;t have an account yet?{" "}
                <button
                  type="button"
                  onClick={() => switchTab("signup")}
                  className="text-[#305455] font-semibold hover:underline ml-1"
                >
                  Create one now
                </button>
              </p>
            ) : (
              <p>
                Already registered with Voxera?{" "}
                <button
                  type="button"
                  onClick={() => switchTab("login")}
                  className="text-[#305455] font-semibold hover:underline ml-1"
                >
                  Log in here
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

