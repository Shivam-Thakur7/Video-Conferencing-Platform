"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ChevronDown,
  FileEdit,
  FileText,
  KeyRound,
  Monitor,
  PlaySquare,
  Video,
} from "lucide-react";
import { ZoomLogo } from "@/components/ui/ZoomLogo";
import { api, setAuthToken } from "@/lib/api";

function ProviderIcon({
  provider,
}: {
  provider: "sso" | "apple" | "google" | "facebook" | "microsoft";
}) {
  if (provider === "sso") {
    return <KeyRound className="w-5 h-5 text-[#1E1F22]" />;
  }
  if (provider === "apple") {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-[#111111]" aria-hidden="true">
        <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
      </svg>
    );
  }
  if (provider === "google") {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
        />
        <path
          fill="#FBBC05"
          d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
        />
      </svg>
    );
  }
  if (provider === "facebook") {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#1877F2" />
        <path
          fill="#ffffff"
          d="M15.3 12.8l.45-2.9h-2.8V8.03c0-.8.39-1.57 1.65-1.57h1.28V4s-1.16-.2-2.27-.2c-2.32 0-3.83 1.4-3.83 3.95V9.9H7.2v2.9h2.58V20h3.17v-7.2h2.35z"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
      <rect x="2" y="2" width="9" height="9" fill="#F25022" />
      <rect x="13" y="2" width="9" height="9" fill="#7FBA00" />
      <rect x="2" y="13" width="9" height="9" fill="#00A4EF" />
      <rect x="13" y="13" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}

const SIGNIN_PROVIDERS: Array<{
  id: "sso" | "apple" | "google" | "facebook" | "microsoft";
  label: string;
}> = [
  { id: "sso", label: "SSO" },
  { id: "apple", label: "Apple" },
  { id: "google", label: "Google" },
  { id: "facebook", label: "Facebook" },
  { id: "microsoft", label: "Microsoft" },
];

const SIGNUP_PROVIDERS: Array<{
  id: "sso" | "apple" | "google" | "facebook" | "microsoft";
  label: string;
}> = [
  { id: "google", label: "Google" },
  { id: "microsoft", label: "Microsoft" },
  { id: "apple", label: "Apple" },
  { id: "facebook", label: "Facebook" },
  { id: "sso", label: "SSO" },
];

const SIGNUP_PERKS = [
  {
    icon: Video,
    text: "Get up to 40 minutes and 100 participants per meeting",
  },
  {
    icon: FileEdit,
    text: "Capture meeting insights with My Notes, an AI notetaker (3 uses per month)",
  },
  {
    icon: FileText,
    text: "Unlimited sharing of AI documents (with attachments under 10MB)",
  },
  {
    icon: Monitor,
    text: "Get 3 editable whiteboards",
  },
  {
    icon: PlaySquare,
    text: "Create up to 5 two-minute videos with Clips",
  },
];

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlMode = searchParams.get("mode") === "signup" ? "signup" : "signin";

  const [mode, setMode] = useState<"signin" | "signup">(urlMode);
  const [step, setStep] = useState<"email" | "credentials">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMode(urlMode);
    setStep("email");
    setError(null);
  }, [urlMode]);

  const switchMode = (nextMode: "signin" | "signup") => {
    setMode(nextMode);
    setStep("email");
    setError(null);
    router.replace(nextMode === "signup" ? "/signin?mode=signup" : "/signin");
  };

  const handleContinueAsDefault = () => {
    setAuthToken(null);
    router.push("/workspace");
  };

  const handleFillDemo = () => {
    setEmail("shivam.thakur@zoomworkplace.dev");
    setPassword("Zoom@2026");
    setStep("credentials");
    setError(null);
  };

  const handleProviderAuth = async () => {
    setError(null);
    setLoading(true);
    try {
      await api.login({
        email: "shivam.thakur@zoomworkplace.dev",
        password: "Zoom@2026",
      });
      router.push("/workspace");
    } catch {
      setAuthToken(null);
      router.push("/workspace");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (step === "email") {
      if (!email.trim() || !email.includes("@")) {
        setError("Please enter a valid email address.");
        return;
      }
      setStep("credentials");
      return;
    }

    if (mode === "signup" && password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        const derivedFirst =
          firstName.trim() || email.trim().split("@")[0].replace(/[._-]+/g, " ") || "Zoom";
        await api.signup({
          email: email.trim(),
          password,
          first_name: derivedFirst,
          last_name: lastName.trim(),
        });
      } else {
        await api.login({ email: email.trim(), password });
      }
      router.push("/workspace");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Authentication failed. Please try again.";
      setError(
        msg === "Not Found"
          ? "Auth endpoint not found on API server. Ensure backend is running the latest version."
          : msg
      );
    } finally {
      setLoading(false);
    }
  };

  if (mode === "signup") {
    return (
      <div
        style={{
          fontFamily: "var(--font-portal)",
          backgroundColor: "#00031C",
          backgroundImage:
            "radial-gradient(200% 90% at 50% 100%, #E7EBFF 0%, #7C84F2 16%, #1B2778 44%, #00031C 76%)",
        }}
        className="min-h-screen flex flex-col justify-between text-white"
      >
        <header className="h-[64px] px-6 sm:px-10 flex items-center justify-between">
          <Link href="/" aria-label="Zoom Home">
            <ZoomLogo tone="light" />
          </Link>
          <div className="flex items-center gap-6 text-[13.5px] font-medium">
            <Link href="/#cta" className="text-white/90 hover:text-white">
              Support
            </Link>
            <span className="inline-flex items-center gap-1 text-white">
              English <ChevronDown className="w-3.5 h-3.5" />
            </span>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 sm:px-8 py-8">
          <div className="max-w-[1020px] w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Features List matching live zoom.us/signup */}
            <div className="hidden lg:block lg:col-span-6 max-w-[420px] space-y-5">
              <h2 className="text-[20px] font-bold tracking-[-0.01em] text-white">
                Create your free basic account
              </h2>
              <ul className="space-y-4">
                {SIGNUP_PERKS.map((perk) => {
                  const Icon = perk.icon;
                  return (
                    <li
                      key={perk.text}
                      className="flex items-start gap-3 text-[14.5px] leading-relaxed text-white/90"
                    >
                      <Icon className="w-5 h-5 text-white/85 shrink-0 mt-0.5" />
                      <span>{perk.text}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Right White Signup Card matching live zoom.us/signup */}
            <div className="lg:col-span-6 w-full max-w-[440px] mx-auto bg-white rounded-[24px] p-7 sm:p-10 shadow-[0_24px_64px_rgba(0,3,29,0.42)] text-[#222325]">
              <h1 className="text-[32px] sm:text-[34px] font-bold text-center tracking-[-0.02em] leading-tight">
                Sign up for free
              </h1>
              <p className="text-[14px] text-[#5E6670] text-center mt-1 mb-7">
                No credit card required
              </p>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {step === "email" ? (
                  <>
                    <div>
                      <label
                        htmlFor="auth-email"
                        className="block text-[13px] font-normal text-[#232333] mb-1.5"
                      >
                        Enter your email address
                      </label>
                      <input
                        id="auth-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email address"
                        className="w-full h-[38px] px-3.5 rounded-[12px] border border-[#4B96F1] text-[14px] text-[#222325] focus:outline-none focus:ring-2 focus:ring-[#0D6BDE]/20"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={!email.trim()}
                      className="w-full h-[38px] rounded-[12px] bg-[#0D6BDE] hover:bg-[#0B5CFF] disabled:bg-[#EFEFEF] disabled:text-[#A5AAB2] text-white text-[14px] font-semibold transition-colors"
                    >
                      Continue
                    </button>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between px-3 py-2 rounded-[10px] bg-[#F4F8FF] border border-[#D8E5F8] text-[13px]">
                      <span className="truncate font-medium text-[#222325]">{email}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setStep("email");
                          setError(null);
                        }}
                        className="text-[#0D6BDE] font-medium hover:underline shrink-0 ml-2"
                      >
                        Change
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label
                          htmlFor="auth-first-name"
                          className="block text-[12.5px] font-medium mb-1"
                        >
                          First Name
                        </label>
                        <input
                          id="auth-first-name"
                          type="text"
                          required
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="First name"
                          autoFocus
                          className="w-full h-[38px] px-3 rounded-[10px] border border-[#C1C6CE] text-[13.5px] focus:outline-none focus:border-[#0D6BDE]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="auth-last-name"
                          className="block text-[12.5px] font-medium mb-1"
                        >
                          Last Name
                        </label>
                        <input
                          id="auth-last-name"
                          type="text"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="Last name"
                          className="w-full h-[38px] px-3 rounded-[10px] border border-[#C1C6CE] text-[13.5px] focus:outline-none focus:border-[#0D6BDE]"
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
                      <input
                        id="auth-password"
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full h-[38px] px-3 rounded-[10px] border border-[#C1C6CE] text-[13.5px] focus:outline-none focus:border-[#0D6BDE]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full h-[38px] rounded-[12px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[14px] font-semibold disabled:opacity-60 transition-colors"
                    >
                      {loading ? "Creating Account..." : "Sign Up"}
                    </button>
                  </>
                )}

                {error && (
                  <div className="flex items-start gap-2 p-2.5 rounded-[10px] bg-[#FFF2F5] border border-[#F6AAB8] text-[#B91C1C] text-[12.5px]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}
              </form>

              <div className="flex items-center gap-3 my-6 text-[12.5px] text-[#686F79]">
                <span className="h-px flex-1 bg-[#ECEEF2]" />
                <span>Or sign up with</span>
                <span className="h-px flex-1 bg-[#ECEEF2]" />
              </div>

              <div className="grid grid-cols-5 gap-2 text-center">
                {SIGNUP_PROVIDERS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={handleProviderAuth}
                    disabled={loading}
                    className="group flex flex-col items-center gap-1.5"
                  >
                    <span className="w-[46px] h-[46px] rounded-[12px] border border-[#E5E8EE] group-hover:border-[#0D6BDE] bg-white flex items-center justify-center shadow-[0_2px_6px_rgba(0,0,0,0.03)] transition-colors">
                      <ProviderIcon provider={p.id} />
                    </span>
                    <span className="text-[11.5px] text-[#686F79] group-hover:text-[#0D6BDE]">
                      {p.label}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-6 text-center text-[13px] text-[#222325]">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signin")}
                  className="text-[#0D6BDE] font-medium hover:underline"
                >
                  Sign In
                </button>
              </div>

              <p className="mt-5 text-center text-[11px] text-[#686F79] leading-relaxed">
                Zoom is protected by reCAPTCHA and the Google{" "}
                <Link href="/#cta" className="text-[#0D6BDE] hover:underline">
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link href="/#cta" className="text-[#0D6BDE] hover:underline">
                  Terms of Service
                </Link>{" "}
                apply.
              </p>

              <div className="mt-3 pt-3 border-t border-[#ECEEF2] text-center">
                <button
                  type="button"
                  onClick={handleContinueAsDefault}
                  className="text-[12.5px] font-medium text-[#0D6BDE] hover:underline"
                >
                  Continue as Default User (Shivam Thakur)
                </button>
              </div>
            </div>
          </div>
        </main>

        <div className="h-6" />
      </div>
    );
  }

  return (
    <div
      style={{ fontFamily: "var(--font-portal)" }}
      className="min-h-screen bg-white flex flex-col text-[#232333]"
    >
      {/* Top White Header matching live zoom.us/signin */}
      <header className="h-[64px] px-4 sm:px-8 lg:px-[54px] bg-white border-b border-[#EBEBEB] flex items-center justify-between gap-3 shrink-0">
        <Link href="/" aria-label="Zoom Home" className="shrink-0">
          <ZoomLogo tone="blue" />
        </Link>
        <div className="flex items-center gap-4 sm:gap-7 text-[13.5px] whitespace-nowrap">
          <span className="text-[#232333]">
            <span className="hidden sm:inline">New to Zoom? </span>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className="text-[#0D6BDE] hover:underline font-medium"
            >
              Sign Up Free
            </button>
          </span>
          <Link href="/#cta" className="hidden sm:inline-block text-[#0D6BDE] hover:underline">
            Support
          </Link>
          <span className="inline-flex items-center gap-1 text-[#0D6BDE] font-medium">
            English <ChevronDown className="w-3.5 h-3.5" />
          </span>
        </div>
      </header>

      {/* 2-Column Split Layout matching live zoom.us/signin (38.5% #F7F9FA aside + 580px overlapping banner) */}
      <main className="flex-1 flex flex-col lg:flex-row">
        {/* Left Promo Column (#F7F9FA) */}
        <div className="hidden lg:flex lg:w-[38.5%] bg-[#F7F9FA] flex-col items-end justify-center py-10 overflow-visible">
          <Link
            href="/#news"
            className="block w-[400px] xl:w-[580px] max-w-none shrink-0 relative z-10 -mr-[48px] xl:-mr-[78px]"
          >
            <img
              src="/zoom-assets/zoomtopia-signin-promo.png"
              alt="Missed the big reveals? Catch the latest product innovations from Zoomtopia 2026"
              className="w-full h-auto block"
            />
          </Link>
        </div>

        {/* Right Pure White Auth Column */}
        <div className="flex-1 bg-white flex flex-col items-center justify-center px-6 py-10 relative z-0">
          <div className="w-full max-w-[360px]">
            <h1 className="text-[32px] font-semibold text-[#222325] text-center mb-7 tracking-[-0.01em]">
              Sign in
            </h1>

            <form onSubmit={handleSubmit} className="space-y-4">
              {step === "email" ? (
                <>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email, Zoom Mail or phone number"
                    className="w-full h-[48px] px-4 rounded-[12px] border border-[#4B96F1] text-[14px] text-[#222325] placeholder:text-[#7D828C] focus:outline-none focus:ring-2 focus:ring-[#0D6BDE]/20"
                  />
                  <button
                    type="submit"
                    className="w-full h-[40px] rounded-[12px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[14px] font-semibold transition-colors"
                  >
                    Next
                  </button>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between px-3.5 py-2 rounded-[10px] bg-[#F4F8FF] border border-[#D8E5F8] text-[13px]">
                    <span className="truncate font-medium text-[#222325]">{email}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setStep("email");
                        setError(null);
                      }}
                      className="text-[#0D6BDE] font-medium hover:underline shrink-0 ml-2"
                    >
                      Change
                    </button>
                  </div>

                  <input
                    id="auth-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    autoFocus
                    className="w-full h-[48px] px-4 rounded-[12px] border border-[#4B96F1] text-[14px] text-[#222325] placeholder:text-[#7D828C] focus:outline-none focus:ring-2 focus:ring-[#0D6BDE]/20"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-[40px] rounded-[12px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[14px] font-semibold disabled:opacity-60 transition-colors"
                  >
                    {loading ? "Signing In..." : "Sign In"}
                  </button>
                </>
              )}

              {error && (
                <div className="flex items-start gap-2 p-2.5 rounded-[10px] bg-[#FFF2F5] border border-[#F6AAB8] text-[#B91C1C] text-[12.5px]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
            </form>

            <div className="flex items-center gap-3 my-7 text-[13px] text-[#686F79]">
              <span className="h-px flex-1 bg-[#ECEEF2]" />
              <span>Or sign in with</span>
              <span className="h-px flex-1 bg-[#ECEEF2]" />
            </div>

            <div className="grid grid-cols-5 gap-2.5 text-center">
              {SIGNIN_PROVIDERS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={handleProviderAuth}
                  disabled={loading}
                  className="group flex flex-col items-center gap-1.5"
                >
                  <span className="w-[52px] h-[52px] rounded-[14px] border border-[#E5E8EE] group-hover:border-[#0D6BDE] bg-white flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.03)] transition-colors">
                    <ProviderIcon provider={p.id} />
                  </span>
                  <span className="text-[12px] text-[#686F79] group-hover:text-[#0D6BDE]">
                    {p.label}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-10 text-center space-y-4">
              <div>
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="text-[13px] text-[#0D6BDE] hover:underline"
                >
                  Forgot email?
                </button>
              </div>

              <div className="flex items-center justify-center gap-5 text-[12.5px] text-[#0D6BDE]">
                <Link href="/#cta" className="hover:underline">
                  Help
                </Link>
                <Link href="/#cta" className="hover:underline">
                  Terms
                </Link>
                <Link href="/#cta" className="hover:underline">
                  Privacy
                </Link>
              </div>

              <p className="text-[11.5px] text-[#686F79] leading-relaxed">
                Zoom is protected by reCAPTCHA and the Google{" "}
                <Link href="/#cta" className="text-[#0D6BDE] hover:underline">
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link href="/#cta" className="text-[#0D6BDE] hover:underline">
                  Terms of Service
                </Link>{" "}
                apply.
              </p>

              <div className="pt-2 border-t border-[#F0F2F5] flex flex-wrap items-center justify-center gap-3 text-[12px]">
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="text-[#0D6BDE] hover:underline"
                >
                  Fill Demo Account
                </button>
                <span className="text-[#CBD5E1]">•</span>
                <button
                  type="button"
                  onClick={handleContinueAsDefault}
                  className="text-[#0D6BDE] hover:underline"
                >
                  Continue as Default User
                </button>
              </div>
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
        <div className="min-h-screen bg-white flex items-center justify-center text-[13.5px] text-[#5E6670]">
          Loading Zoom Sign In...
        </div>
      }
    >
      <SignInContent />
    </Suspense>
  );
}
