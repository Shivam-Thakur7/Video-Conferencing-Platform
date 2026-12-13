"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Lock, Mail, User as UserIcon } from "lucide-react";
import { ZoomLogo } from "@/components/ui/ZoomLogo";
import { api, setAuthToken } from "@/lib/api";

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlMode = searchParams.get("mode") === "signup" ? "signup" : "signin";

  const [mode, setMode] = useState<"signin" | "signup">(urlMode);

  useEffect(() => {
    setMode(urlMode);
    setError(null);
  }, [urlMode]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === "signup") {
        await api.signup({
          email: email.trim(),
          password,
          first_name: firstName.trim() || "Zoom",
          last_name: lastName.trim() || "User",
        });
      } else {
        await api.login({ email: email.trim(), password });
      }
      router.push("/workspace");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Authentication failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{ fontFamily: "var(--font-portal)" }}
      className="min-h-screen bg-[#F7F8FA] flex flex-col justify-between text-[#232333]"
    >
      <header className="h-[64px] px-6 sm:px-10 bg-white border-b border-[#ECEEF2] flex items-center justify-between">
        <Link href="/" aria-label="Zoom Home">
          <ZoomLogo tone="blue" />
        </Link>
        <div className="flex items-center gap-5 text-[14px]">
          <Link href="/join" className="text-[#0D6BDE] hover:underline">
            Join a Meeting
          </Link>
          <button
            type="button"
            onClick={() => {
              setAuthToken(null);
              router.push("/workspace");
            }}
            className="text-[#4E5560] hover:text-[#0D6BDE]"
          >
            Continue as Default User
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="max-w-[820px] w-full grid grid-cols-1 md:grid-cols-2 bg-white rounded-[16px] border border-[#E5E8EE] shadow-[0_20px_60px_rgba(0,5,61,0.08)] overflow-hidden">
          {/* Left Visual Column */}
          <div className="hidden md:flex flex-col justify-between p-8 bg-gradient-to-br from-[#F4F8FF] to-[#EBF2FF] border-r border-[#ECEEF2]">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white text-[#0D6BDE] text-[12px] font-semibold shadow-xs">
                Zoom Workplace
              </span>
              <h2 className="text-[24px] font-bold text-[#00053D] leading-snug">
                One platform to connect and collaborate.
              </h2>
              <p className="text-[13.5px] text-[#454D58] leading-relaxed">
                Sign in or create a new Zoom Workplace account with your own Personal Meeting ID, or use the pre-seeded default account with zero setup.
              </p>
            </div>

            <div className="rounded-xl bg-white/90 border border-[#D8E5F8] p-4 space-y-2 text-[12.5px]">
              <div className="font-semibold text-[#00053D] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#0D6BDE]" />
                Demo Account Credentials
              </div>
              <div className="text-[#4E5560]">
                Email: <span className="font-mono text-[#222325]">shivam.thakur@zoomworkplace.dev</span>
              </div>
              <div className="text-[#4E5560]">
                Password: <span className="font-mono text-[#222325]">Zoom@2026</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setEmail("shivam.thakur@zoomworkplace.dev");
                  setPassword("Zoom@2026");
                }}
                className="mt-1 text-[#0D6BDE] font-semibold hover:underline inline-flex items-center gap-1"
              >
                Autofill demo credentials <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="p-7 sm:p-8 flex flex-col justify-center">
            <div className="flex items-center gap-2 p-1 rounded-[10px] bg-[#F1F4F6] mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setError(null);
                }}
                className={`flex-1 h-8 rounded-[8px] text-[13.5px] font-semibold transition-colors ${
                  mode === "signin"
                    ? "bg-white text-[#222325] shadow-xs"
                    : "text-[#5E6670] hover:text-[#222325]"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError(null);
                }}
                className={`flex-1 h-8 rounded-[8px] text-[13.5px] font-semibold transition-colors ${
                  mode === "signup"
                    ? "bg-white text-[#222325] shadow-xs"
                    : "text-[#5E6670] hover:text-[#222325]"
                }`}
              >
                Sign Up
              </button>
            </div>

            <h1 className="text-[22px] font-bold text-[#222325] mb-5">
              {mode === "signin" ? "Sign In" : "Create Account"}
            </h1>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === "signup" && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[12.5px] font-medium mb-1">
                      First Name
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-[#8E95A0] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="First name"
                        className="w-full h-[38px] pl-9 pr-3 rounded-[10px] border border-[#C1C6CE] text-[13.5px] focus:outline-none focus:border-[#0D6BDE]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-medium mb-1">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Last name"
                      className="w-full h-[38px] px-3 rounded-[10px] border border-[#C1C6CE] text-[13.5px] focus:outline-none focus:border-[#0D6BDE]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-[12.5px] font-medium mb-1"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8E95A0] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full h-[38px] pl-9 pr-3 rounded-[10px] border border-[#C1C6CE] text-[13.5px] focus:outline-none focus:border-[#0D6BDE]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-[12.5px] font-medium mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8E95A0] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === "signup" ? "At least 6 characters" : "Enter password"}
                    className="w-full h-[38px] pl-9 pr-3 rounded-[10px] border border-[#C1C6CE] text-[13.5px] focus:outline-none focus:border-[#0D6BDE]"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 p-2.5 rounded-[10px] bg-[#FFF2F5] border border-[#F6AAB8] text-[#B91C1C] text-[12.5px]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-[40px] rounded-[12px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[14px] font-semibold disabled:opacity-60 transition-colors"
              >
                {loading
                  ? mode === "signin"
                    ? "Signing In..."
                    : "Creating Account..."
                  : mode === "signin"
                  ? "Sign In"
                  : "Sign Up"}
              </button>
            </form>

            <div className="mt-4 pt-4 border-t border-[#ECEEF2] text-center">
              <button
                type="button"
                onClick={() => {
                  setAuthToken(null);
                  router.push("/workspace");
                }}
                className="text-[13px] font-medium text-[#0D6BDE] hover:underline"
              >
                Continue directly as Shivam Thakur (No Login Needed)
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center text-[13.5px] text-[#5E6670]">
          Loading Zoom Sign In...
        </div>
      }
    >
      <SignInContent />
    </Suspense>
  );
}
