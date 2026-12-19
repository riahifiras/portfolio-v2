"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import Link from "next/link";

export default function AdminLoginPage() {
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    try {
      const result = await signIn("credentials", {
        email: formData.get("email"),
        password: formData.get("password"),
        redirect: false,
        callbackUrl: "/admin",
      });

      if (result?.error) {
        setError("Sign-in failed. Check your credentials and try again.");
        return;
      }

      window.location.assign(result?.url || "/admin");
    } catch {
      setError("The sign-in service could not be reached. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#cbd4d4] px-4 py-10 text-black">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 top-[-10rem] h-96 w-96 rounded-full bg-blue-700/10 blur-3xl" />
        <div className="absolute -bottom-48 -right-24 h-[28rem] w-[28rem] rounded-full bg-blue-700/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-medium text-black/60 transition hover:bg-black/5 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to portfolio
        </Link>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-3xl border border-black/10 bg-white/75 p-6 shadow-[0_24px_80px_rgba(22,24,29,0.12)] backdrop-blur-xl sm:p-9"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-700/10 text-blue-700">
            <LockKeyhole size={22} aria-hidden="true" />
          </div>

          <div>
            <p className="text-sm font-bold tracking-wide text-blue-700">Firas<span className="text-black">.</span></p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">Welcome back</h1>
            <p className="mt-2 text-sm leading-6 text-black/60">Sign in to manage your portfolio.</p>
          </div>

          <div className="space-y-5">
            <label className="block space-y-2 text-sm font-medium">
              <span>Email</span>
              <input
                name="email"
                type="email"
                autoComplete="username"
                required
                className="min-h-12 w-full rounded-xl border border-black/15 bg-white px-4 text-base text-black outline-none transition placeholder:text-black/35 focus:border-blue-700 focus:ring-4 focus:ring-blue-700/10"
              />
            </label>
            <label className="block space-y-2 text-sm font-medium">
              <span>Password</span>
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="min-h-12 w-full rounded-xl border border-black/15 bg-white px-4 text-base text-black outline-none transition placeholder:text-black/35 focus:border-blue-700 focus:ring-4 focus:ring-blue-700/10"
              />
            </label>
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-red-700/15 bg-red-700/5 px-4 py-3 text-sm text-red-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="min-h-12 w-full rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white shadow-lg shadow-blue-900/15 transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-700/25 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
          <p className="text-center text-xs text-black/45">Private owner access</p>
        </form>
      </div>
    </main>
  );
}
