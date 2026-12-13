"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronRight, ExternalLink, Menu, Search, Star, X } from "lucide-react";
import { ProfilePopover } from "@/components/ui/ProfilePopover";
import { ZoomLogo } from "@/components/ui/ZoomLogo";
import { ZoomVirtualAgent } from "@/components/ui/ZoomVirtualAgent";
import { api } from "@/lib/api";
import type { User } from "@/types/zoom";

const SIDEBAR_PRODUCTS: Array<{
  label: string;
  href: string;
  badge?: string;
  external?: boolean;
}> = [
  { label: "AI", href: "/workspace", badge: "New", external: true },
  { label: "Meetings", href: "/meetings" },
  { label: "Recordings", href: "/workspace" },
  { label: "Summaries", href: "/workspace" },
  { label: "Hub", href: "/workspace", badge: "New", external: true },
  { label: "Whiteboards", href: "/workspace", external: true },
  { label: "Notes", href: "/workspace" },
  { label: "Clips", href: "/workspace", external: true },
  { label: "Canvas", href: "/workspace", external: true },
  { label: "Paper", href: "/workspace", external: true },
  { label: "Sheets", href: "/workspace", external: true },
  { label: "Slides", href: "/workspace", external: true },
  { label: "Tasks", href: "/workspace", external: true },
  { label: "Scheduler", href: "/meeting/schedule", external: true },
  { label: "Discover More Products", href: "/" },
];

const SIDEBAR_GROUPS = ["My Account", "Admin", "Support"];

const PORTAL_FOOTER_COLUMNS = [
  {
    title: "About",
    links: [
      "Zoom Blog",
      "Customers",
      "Our Team",
      "Careers",
      "Integrations",
      "Partners",
      "Investors",
      "Press",
      "Sustainability & ESG",
      "Zoom Cares",
      "Media Kit",
      "How to Videos",
      "Developer Platform",
      "Zoom Ventures",
      "Zoom Merchandise Store",
    ],
  },
  {
    title: "Download",
    links: [
      "Zoom Workplace App",
      "Zoom Rooms Client",
      "Browser Extension",
      "Outlook Plug-in",
      "Zoom Plugin for HCL Notes",
      "Zoom Plugin Admin Tool for HCL Notes",
      "Android App",
      "Zoom Virtual Backgrounds",
    ],
  },
  {
    title: "Sales",
    links: [
      "1.888.799.9666",
      "Contact Sales",
      "Plans & Pricing",
      "Request a Demo",
      "Webinars and Events",
      "Zoom Experience Center",
    ],
  },
  {
    title: "Support",
    links: [
      "Test Zoom",
      "Account",
      "Support Center",
      "Learning Center",
      "Zoom Community",
      "Feedback",
      "Contact Us",
      "Accessibility",
      "Developer support",
      "Privacy, Security, Legal Policies, and Modern Slavery Act Transparency Statement",
    ],
  },
];

interface ZoomPortalLayoutProps {
  user?: User | null;
  activeItem?: string;
  children: React.ReactNode;
}

export function ZoomPortalLayout({
  user: propUser,
  activeItem = "Meetings",
  children,
}: ZoomPortalLayoutProps) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(propUser || null);
  const [openMenu, setOpenMenu] = useState<"host" | "webapp" | "profile" | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<Record<string, boolean>>({});
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (propUser) {
      setUser(propUser);
      return;
    }
    api
      .getDashboard()
      .then((d) => setUser(d.user))
      .catch(() => {});
  }, [propUser]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setSearchOpen(false);
      }
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const handleInstantHost = async (mode: "video_off" | "video_on" | "share_only") => {
    setOpenMenu(null);
    try {
      const created = await api.createMeeting({
        topic: `${user?.display_name || "Shivam Thakur"}'s Zoom Meeting`,
        meeting_type: 1,
        duration_minutes: 45,
        settings: { host_video: mode === "video_on" },
      });
      const qs = new URLSearchParams({
        host: "true",
        name: user?.display_name || "Shivam Thakur",
      });
      if (mode === "video_off") qs.set("video", "off");
      if (mode === "share_only") {
        qs.set("video", "off");
        qs.set("share", "true");
      }
      router.push(`/meeting/${created.meeting_number}?${qs.toString()}`);
    } catch {
      router.push("/workspace");
    }
  };

  const userInitial = (user?.display_name || "S").charAt(0).toUpperCase();

  return (
    <div
      style={{ fontFamily: "var(--font-portal)" }}
      className="min-h-screen flex flex-col bg-white text-[#232333] text-[14px] leading-[20px] font-normal tracking-[-0.005em]"
    >
      {/* Top Dark Resource Bar (40px, #00031F) */}
      <div className="hidden md:flex h-[40px] bg-[#00031F] text-white px-6 items-center justify-end gap-5 text-[12px] font-medium">
        {searchOpen ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearchOpen(false);
              router.push(searchTerm.trim() ? `/meetings?q=${encodeURIComponent(searchTerm.trim())}` : "/meetings");
            }}
            className="flex items-center gap-1.5"
          >
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search meetings or ID..."
              autoFocus
              className="h-6 w-48 px-2.5 rounded bg-white/15 text-white placeholder:text-white/60 text-[12px] focus:outline-none focus:ring-1 focus:ring-[#9FC5FF]"
            />
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex items-center gap-1.5 hover:text-[#9FC5FF] transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search</span>
          </button>
        )}
        <Link href="/#cta" className="hover:text-[#9FC5FF] transition-colors">
          Support
        </Link>
        <span className="text-white/90">1.888.799.9666</span>
        <span className="h-3.5 w-px bg-white/25" />
        <Link href="/#cta" className="hover:text-[#9FC5FF] transition-colors">
          Contact Sales
        </Link>
        <Link href="/#cta" className="hover:text-[#9FC5FF] transition-colors">
          Request a Demo
        </Link>
      </div>

      {/* Main White Portal Header (64px) matching zoom.us portal */}
      <header
        ref={headerRef}
        className="h-[64px] px-4 sm:px-6 bg-white border-b border-[#ECEEF2] flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-40"
      >
        <div className="flex items-center gap-2.5 sm:gap-8 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#4E5566] hover:bg-[#F1F4F6] shrink-0"
            aria-label="Open portal navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link href="/" aria-label="Zoom Home" className="shrink-0">
            <ZoomLogo tone="blue" />
          </Link>
          <nav className="hidden xl:flex items-center gap-7 text-[14px] font-normal text-[#4E5566]">
            <Link href="/#platform" className="hover:text-[#0B5CFF] transition-colors">
              Products
            </Link>
            <Link href="/#platform" className="hover:text-[#0B5CFF] transition-colors">
              Solutions
            </Link>
            <Link href="/#news" className="hover:text-[#0B5CFF] transition-colors">
              Resources
            </Link>
            <Link href="/#cta" className="hover:text-[#0B5CFF] transition-colors whitespace-nowrap">
              Plans &amp; Pricing
            </Link>
          </nav>
        </div>

        <nav className="flex items-center gap-3.5 sm:gap-6 text-[13.5px] sm:text-[14px] font-normal text-[#4E5566] shrink-0">
          <Link
            href="/meeting/schedule"
            className="hidden md:inline-block hover:text-[#0B5CFF] transition-colors"
          >
            Schedule
          </Link>
          <Link href="/join" className="hover:text-[#0B5CFF] transition-colors">
            Join
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === "host" ? null : "host"))}
              className="inline-flex items-center gap-1 hover:text-[#0B5CFF] transition-colors py-1"
            >
              <span>Host</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {openMenu === "host" && (
              <div className="absolute right-0 top-[calc(100%+10px)] w-[180px] max-w-[calc(100vw-24px)] rounded-[10px] bg-white border border-[#E5E8EE] shadow-xl py-1.5 z-50 text-[13px] font-medium text-[#232333] leading-normal">
                <button
                  type="button"
                  onClick={() => handleInstantHost("video_off")}
                  className="w-full text-left px-4 py-2 hover:bg-[#F3F8FF] hover:text-[#0B5CFF]"
                >
                  With Video Off
                </button>
                <button
                  type="button"
                  onClick={() => handleInstantHost("video_on")}
                  className="w-full text-left px-4 py-2 hover:bg-[#F3F8FF] hover:text-[#0B5CFF]"
                >
                  With Video On
                </button>
                <button
                  type="button"
                  onClick={() => handleInstantHost("share_only")}
                  className="w-full text-left px-4 py-2 hover:bg-[#F3F8FF] hover:text-[#0B5CFF]"
                >
                  Screen Share Only
                </button>
              </div>
            )}
          </div>

          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === "webapp" ? null : "webapp"))}
              className="inline-flex items-center gap-1 hover:text-[#0B5CFF] transition-colors whitespace-nowrap py-1"
            >
              <span>Web App</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {openMenu === "webapp" && (
              <div className="absolute right-0 top-[calc(100%+10px)] w-[188px] max-w-[calc(100vw-24px)] rounded-[10px] bg-white border border-[#E5E8EE] shadow-xl py-1.5 z-50 text-[13px] font-medium text-[#232333] leading-normal">
                <Link
                  href="/workspace"
                  onClick={() => setOpenMenu(null)}
                  className="block px-4 py-2 hover:bg-[#F3F8FF] hover:text-[#0B5CFF]"
                >
                  Open Workplace
                </Link>
                <Link
                  href="/meetings"
                  onClick={() => setOpenMenu(null)}
                  className="block px-4 py-2 hover:bg-[#F3F8FF] hover:text-[#0B5CFF]"
                >
                  My Meetings
                </Link>
                <Link
                  href="/join"
                  onClick={() => setOpenMenu(null)}
                  className="block px-4 py-2 hover:bg-[#F3F8FF] hover:text-[#0B5CFF]"
                >
                  Join a Meeting
                </Link>
              </div>
            )}
          </div>

          {/* Circular Avatar matching live zoom.us portal */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === "profile" ? null : "profile"))}
              aria-label="Profile options"
              title={user?.display_name || "Shivam Thakur"}
              className="w-[32px] h-[32px] rounded-full bg-[#007B83] hover:bg-[#006970] text-white text-[13px] font-semibold flex items-center justify-center transition-colors"
            >
              {userInitial}
            </button>
            {openMenu === "profile" && (
              <ProfilePopover user={user} onClose={() => setOpenMenu(null)} />
            )}
          </div>
        </nav>
      </header>

      {/* Mobile/Tablet Portal Drawer (< lg) */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#F7F7FA] border-b border-[#E5E8EE] px-4 py-3 space-y-1.5 z-30 animate-dropdown-fade">
          <Link
            href="/workspace"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-[10px] text-[14px] text-[#232333] hover:bg-[#ECEFF5]"
          >
            Home
          </Link>
          <Link
            href="/meetings"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-[10px] text-[14px] font-medium text-[#0D6BDE] bg-[#F2F8FF]"
          >
            My Meetings
          </Link>
          <Link
            href="/meeting/schedule"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-[10px] text-[14px] text-[#232333] hover:bg-[#ECEFF5]"
          >
            Schedule a Meeting
          </Link>
          <Link
            href="/workspace"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-[10px] text-[14px] text-[#232333] hover:bg-[#ECEFF5]"
          >
            Open Workplace
          </Link>
          <Link
            href="/join"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-[10px] text-[14px] text-[#232333] hover:bg-[#ECEFF5]"
          >
            Join a Meeting
          </Link>
        </div>
      )}

      {/* Main Layout: 300px Left Sidebar + Content Body */}
      <div className="flex-1 flex min-w-0">
        <aside className="hidden lg:flex w-[300px] shrink-0 bg-[#F7F7FA] py-2 flex-col justify-start">
          <Link
            href="/workspace"
            className="mx-1.5 px-3 min-h-[32px] py-[3px] rounded-[12px] flex items-center text-[14px] text-[#232333] hover:bg-[#ECEFF5]"
          >
            Home
          </Link>

          <div className="mt-2 px-4 py-1.5 text-[12px] text-[#7D828C]">
            My Products
          </div>

          <div className="flex flex-col">
            {SIDEBAR_PRODUCTS.map((item) => {
              const isActive = item.label === activeItem;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`mx-1.5 px-3 min-h-[32px] py-[3px] rounded-[12px] flex items-center justify-between text-[14px] transition-colors ${
                    isActive
                      ? "bg-[#F2F8FF] text-[#0D6BDE] font-normal"
                      : "text-[#232333] hover:bg-[#ECEFF5] font-normal"
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    {item.badge && (
                      <span className="px-1.5 py-0.5 rounded bg-[#E6F0FF] text-[#0B5CFF] text-[10px] font-semibold leading-none">
                        {item.badge}
                      </span>
                    )}
                    {item.external && (
                      <ExternalLink className="w-3.5 h-3.5 text-[#7B818C]" />
                    )}
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="mt-2 flex flex-col border-t border-[#ECEFF4] pt-2">
            {SIDEBAR_GROUPS.map((group) => {
              const isOpen = Boolean(expandedGroup[group]);
              return (
                <button
                  key={group}
                  type="button"
                  onClick={() =>
                    setExpandedGroup((prev) => ({
                      ...prev,
                      [group]: !prev[group],
                    }))
                  }
                  className="mx-2 px-2 py-2 rounded-[8px] flex items-center gap-1.5 text-[14px] text-[#232333] hover:bg-[#ECEFF5] text-left"
                >
                  <ChevronRight
                    className={`w-3.5 h-3.5 text-[#6E7680] transition-transform ${
                      isOpen ? "rotate-90" : ""
                    }`}
                  />
                  <span>{group}</span>
                </button>
              );
            })}
          </div>

          <div className="px-6 mt-5">
            <Link
              href="/#cta"
              className="inline-flex items-center justify-center gap-1.5 h-[32px] px-[14px] rounded-[24px] border border-[#00F0EA] bg-transparent text-[#0B5CFF] hover:bg-[#E6F0FF]/50 text-[14px] leading-[18px] font-normal transition-colors"
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>Upgrade to Pro</span>
            </Link>
          </div>
        </aside>

        <main className="flex-1 min-w-0 p-5 sm:p-8 bg-white">{children}</main>
      </div>

      {/* Dark Slate-Navy Zoom Portal Footer (#39394D) */}
      <footer className="bg-[#39394D] text-[#E4E6EE] px-6 sm:px-14 pt-12 pb-8 text-[12px]">
        <div className="max-w-[1320px] mx-auto grid grid-cols-2 md:grid-cols-5 gap-8">
          {PORTAL_FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-[13px] font-semibold text-white mb-3">
                {col.title}
              </h3>
              <ul className="space-y-1.5 text-[#D1D4DF]">
                {col.links.map((label) => (
                  <li key={label}>
                    <Link href="/#cta" className="hover:text-white hover:underline">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="space-y-4">
            <div>
              <h3 className="text-[13px] font-semibold text-white mb-2">Language</h3>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[4px] border border-white/25 text-white text-[12px]">
                English ▾
              </div>
            </div>
            <div>
              <h3 className="text-[13px] font-semibold text-white mb-2">Currency</h3>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[4px] border border-white/25 text-white text-[12px]">
                Indian Rupee ₹ ▾
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-[1320px] mx-auto mt-10 pt-5 border-t border-white/10 text-center text-[11.5px] text-[#C8CBD6]">
          Copyright ©2026 Zoom Communications, Inc. All rights reserved. Terms |
          Privacy | Trust Center | Acceptable Use Guidelines | Legal &amp;
          Compliance | Your Privacy Choices | Cookie Preferences
        </div>
      </footer>

      <ZoomVirtualAgent />
    </div>
  );
}
