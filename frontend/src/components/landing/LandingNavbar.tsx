"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  ChevronDown,
  ChevronRight,
  Download,
  Globe,
  Grid,
  LayoutDashboard,
  LogIn,
  Menu,
  PlusSquare,
  Search,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { ZoomLogo } from "@/components/ui/ZoomLogo";
import { MEET_DROPDOWN_ACTIONS, type MeetActionId } from "@/config/zoomData";
import {
  AI_MEGA_CATEGORIES,
  APP_LAUNCHER_WORKPLACE,
  PRODUCTS_MEGA_CATEGORIES,
  SEARCH_SUGGESTIONS,
  SOLUTIONS_MEGA_COLUMNS,
} from "@/config/zoomLandingData";
import type { User } from "@/types/zoom";

interface LandingNavbarProps {
  user: User | null;
  onMeetAction: (action: MeetActionId) => void;
  onOpenWorkplace: () => void;
}

type ActivePopover =
  | "products"
  | "ai"
  | "solutions"
  | "search"
  | "language"
  | "meet"
  | "apps"
  | "profile"
  | null;

const MEET_ICONS: Record<MeetActionId, React.ReactNode> = {
  join: <LogIn className="w-4 h-4 text-[#0B5CFF]" />,
  host: <Video className="w-4 h-4 text-[#FF742E]" />,
  schedule: <Calendar className="w-4 h-4 text-[#0B5CFF]" />,
  pmi: <LayoutDashboard className="w-4 h-4 text-[#00053D]" />,
};

export function LandingNavbar({
  user,
  onMeetAction,
  onOpenWorkplace,
}: LandingNavbarProps) {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<ActivePopover>(null);
  const [activeProdCat, setActiveProdCat] = useState(PRODUCTS_MEGA_CATEGORIES[0].id);
  const [searchInput, setSearchInput] = useState("");
  const [selectedLang, setSelectedLang] = useState("English");
  const [mobileOpen, setMobileOpen] = useState(false);

  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const toggleMenu = (menu: Exclude<ActivePopover, null>) => {
    setOpenMenu((curr) => (curr === menu ? null : menu));
  };

  const textColor = scrolled ? "text-[#00053D]" : "text-white";
  const hoverBg = scrolled ? "hover:bg-[#E6F0FF]" : "hover:bg-white/10";
  const activeNavBg = scrolled ? "bg-[#E6F0FF]" : "bg-white/15";

  const currentProdCat =
    PRODUCTS_MEGA_CATEGORIES.find((c) => c.id === activeProdCat) ||
    PRODUCTS_MEGA_CATEGORIES[0];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpenMenu(null);
    if (searchInput.toLowerCase().includes("test") || searchInput.toLowerCase().includes("join")) {
      onMeetAction("join");
    } else {
      onOpenWorkplace();
    }
  };

  return (
    <header
      ref={navRef}
      className={`fixed top-0 inset-x-0 z-50 h-[78px] transition-all duration-200 ${
        scrolled
          ? "bg-white border-b border-[#E5E8EE] shadow-[0_4px_20px_rgba(0,5,61,0.06)]"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-8 flex items-center justify-between gap-3">
        {/* Left: Zoom Logo + Click-Only Nav Items */}
        <div className="flex items-center gap-4">
          <Link href="/" className="shrink-0 flex items-center mr-2" aria-label="Zoom Home">
            <ZoomLogo tone={scrolled ? "blue" : "light"} />
          </Link>

          <nav className="hidden lg:flex items-center gap-0.5" aria-label="Primary">
            <button
              type="button"
              onClick={() => toggleMenu("products")}
              aria-expanded={openMenu === "products"}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[12px] text-[14px] font-medium transition-colors duration-150 ${textColor} ${
                openMenu === "products" ? activeNavBg : hoverBg
              }`}
            >
              <span>Products</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openMenu === "products" ? "rotate-180" : ""
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => toggleMenu("ai")}
              aria-expanded={openMenu === "ai"}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[12px] text-[14px] font-medium transition-colors duration-150 ${textColor} ${
                openMenu === "ai" ? activeNavBg : hoverBg
              }`}
            >
              <Sparkles
                className={`w-3.5 h-3.5 ${scrolled ? "text-[#0B5CFF]" : "text-[#90B7FF]"}`}
              />
              <span>AI</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openMenu === "ai" ? "rotate-180" : ""
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => toggleMenu("solutions")}
              aria-expanded={openMenu === "solutions"}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[12px] text-[14px] font-medium transition-colors duration-150 ${textColor} ${
                openMenu === "solutions" ? activeNavBg : hoverBg
              }`}
            >
              <span>Solutions</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openMenu === "solutions" ? "rotate-180" : ""
                }`}
              />
            </button>

            <a
              href="#cta"
              onClick={() => setOpenMenu(null)}
              className={`inline-flex items-center px-3 py-2 rounded-[12px] text-[14px] font-medium transition-colors duration-150 ${textColor} ${hoverBg}`}
            >
              Pricing
            </a>
          </nav>
        </div>

        {/* Right Utilities (Click-Only Popovers matching zoom.com) */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Search Trigger */}
          <button
            type="button"
            onClick={() => toggleMenu("search")}
            aria-expanded={openMenu === "search"}
            aria-label="Open search"
            className={`hidden lg:inline-flex items-center justify-center w-10 h-10 rounded-[10px] transition-colors ${textColor} ${
              openMenu === "search" ? activeNavBg : hoverBg
            }`}
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          {/* Language Globe */}
          <div className="relative hidden lg:block">
            <button
              type="button"
              onClick={() => toggleMenu("language")}
              aria-expanded={openMenu === "language"}
              aria-label="Language"
              className={`inline-flex items-center justify-center w-9 h-9 rounded-[10px] transition-colors ${textColor} ${
                openMenu === "language" ? activeNavBg : hoverBg
              }`}
            >
              <Globe className="w-[18px] h-[18px]" />
            </button>

            {openMenu === "language" && (
              <div className="absolute right-0 mt-2.5 w-44 bg-white text-[#00053D] rounded-2xl shadow-[0_18px_48px_rgba(0,5,61,0.22)] border border-[#E5E8EE] p-1.5 z-50 animate-dropdown-fade">
                {["English", "Español", "Français", "Deutsch", "日本語"].map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => {
                      setSelectedLang(lang);
                      setOpenMenu(null);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-[13px] font-medium transition-colors ${
                      selectedLang === lang
                        ? "bg-[#E6F0FF] text-[#0B5CFF] font-semibold"
                        : "hover:bg-[#F4F6FA]"
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Meet ^ Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu("meet")}
              aria-expanded={openMenu === "meet"}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] text-[14px] font-medium transition-colors duration-200 ${textColor} ${
                openMenu === "meet" ? activeNavBg : hoverBg
              }`}
            >
              <span>Meet</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openMenu === "meet" ? "rotate-180" : ""
                }`}
              />
            </button>

            {openMenu === "meet" && (
              <div
                role="menu"
                className="absolute right-0 mt-2.5 w-64 bg-white text-[#00053D] rounded-2xl shadow-[0_18px_48px_rgba(0,5,61,0.22)] border border-[#E5E8EE] p-2 z-50 animate-dropdown-fade"
              >
                {MEET_DROPDOWN_ACTIONS.map((action) => (
                  <button
                    key={action.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpenMenu(null);
                      onMeetAction(action.id);
                    }}
                    className="w-full flex items-start gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-[#E6F0FF]/70 transition-colors"
                  >
                    <span className="mt-0.5 shrink-0">{MEET_ICONS[action.id]}</span>
                    <span>
                      <span className="block text-[14px] font-medium text-[#00053D] leading-5">
                        {action.label}
                      </span>
                      <span className="block text-[11px] text-[#5E6670] leading-4">
                        {action.description}
                      </span>
                    </span>
                  </button>
                ))}
                <div className="mt-1 pt-1 border-t border-[#EFF2F6]">
                  <Link
                    href="/workspace"
                    onClick={() => setOpenMenu(null)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-semibold text-[#0B5CFF] hover:bg-[#E6F0FF]/70"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Open Workplace Dashboard
                  </Link>
                </div>
              </div>
            )}
          </div>

          <a
            href="#cta"
            onClick={() => setOpenMenu(null)}
            className={`hidden xl:inline-flex px-2.5 py-2 rounded-[10px] text-[14px] font-medium transition-colors ${textColor} ${hoverBg}`}
          >
            Support
          </a>

          {/* Secondary CTA: 136x46px exact zoom_exact_specs.json */}
          <Link
            href="/workspace"
            className={`hidden lg:inline-flex items-center justify-center h-[46px] px-5 rounded-[12px] text-[14px] font-semibold transition-all duration-300 ${
              scrolled
                ? "bg-[#E6F0FF] hover:bg-[#D5E6FF] text-[#00053D]"
                : "bg-white hover:bg-[#E6F0FF] text-[#00053D]"
            }`}
          >
            Open Workplace
          </Link>

          {/* Primary CTA: 128x46px exact zoom_exact_specs.json */}
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              onMeetAction("host");
            }}
            className="hidden lg:inline-flex items-center justify-center h-[46px] px-5 rounded-[12px] bg-[#0B5CFF] hover:bg-[#0047D6] text-white text-[14px] font-semibold transition-all duration-300"
          >
            Host Meeting
          </button>

          {/* 9-Dot App Launcher Grid (matches Image 6) */}
          <div className="relative hidden lg:block">
            <button
              type="button"
              onClick={() => toggleMenu("apps")}
              aria-expanded={openMenu === "apps"}
              aria-label="Zoom Apps Launcher"
              className={`inline-flex items-center justify-center w-10 h-10 rounded-[10px] transition-colors ${textColor} ${
                openMenu === "apps" ? activeNavBg : hoverBg
              }`}
            >
              <Grid className="w-[18px] h-[18px]" />
            </button>

            {openMenu === "apps" && (
              <div className="absolute right-0 mt-2.5 w-[356px] bg-white text-[#00053D] rounded-2xl shadow-[0_24px_64px_rgba(0,5,61,0.22)] border border-[#E5E8EE] p-5 z-50 animate-dropdown-fade">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[15px] font-bold text-[#00053D]">Zoom Workplace</span>
                  <Link
                    href="/workspace"
                    onClick={() => setOpenMenu(null)}
                    className="text-[12px] font-medium text-[#5E6670] hover:text-[#0B5CFF]"
                  >
                    View All
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-y-4 gap-x-2 text-center pb-4 border-b border-[#EFF2F6]">
                  {APP_LAUNCHER_WORKPLACE.map((app) => (
                    <Link
                      key={app.label}
                      href={app.href}
                      onClick={() => setOpenMenu(null)}
                      className="flex flex-col items-center gap-1.5 group"
                    >
                      <span className="w-9 h-9 rounded-xl bg-[#E6F0FF] group-hover:bg-[#0B5CFF] text-[#0B5CFF] group-hover:text-white flex items-center justify-center transition-colors">
                        <Video className="w-4 h-4" />
                      </span>
                      <span className="text-[11px] font-medium text-[#222325] leading-tight">
                        {app.label}
                      </span>
                    </Link>
                  ))}
                </div>

                <div className="pt-4">
                  <div className="text-[14px] font-bold text-[#00053D] mb-3">
                    Quick Actions
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center mb-4">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        onMeetAction("host");
                      }}
                      className="flex flex-col items-center gap-1.5"
                    >
                      <span className="w-10 h-10 rounded-xl bg-[#FF742E] text-white flex items-center justify-center shadow">
                        <Video className="w-5 h-5" />
                      </span>
                      <span className="text-[11px] font-medium">New Meeting</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        onMeetAction("join");
                      }}
                      className="flex flex-col items-center gap-1.5"
                    >
                      <span className="w-10 h-10 rounded-xl bg-[#0B5CFF] text-white flex items-center justify-center shadow">
                        <PlusSquare className="w-5 h-5" />
                      </span>
                      <span className="text-[11px] font-medium">Join</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        onMeetAction("schedule");
                      }}
                      className="flex flex-col items-center gap-1.5"
                    >
                      <span className="w-10 h-10 rounded-xl bg-[#0B5CFF] text-white flex items-center justify-center shadow">
                        <Calendar className="w-5 h-5" />
                      </span>
                      <span className="text-[11px] font-medium">Schedule</span>
                    </button>
                  </div>
                  <Link
                    href="/workspace"
                    onClick={() => setOpenMenu(null)}
                    className="block w-full text-center py-2.5 rounded-xl bg-[#0B5CFF] hover:bg-[#0047D6] text-white text-[13px] font-semibold transition-colors"
                  >
                    Open Workplace
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* ST Profile Avatar (matches Image 7) */}
          <div className="relative hidden lg:block">
            <button
              type="button"
              onClick={() => toggleMenu("profile")}
              aria-expanded={openMenu === "profile"}
              aria-label="User profile menu"
              className="shrink-0 rounded-full hover:ring-2 hover:ring-white/60 transition-all"
            >
              <Avatar
                name={user?.display_name || "Shivam Tiwari"}
                initials={user?.avatar_initials || "ST"}
                color={user?.avatar_color || "#0B5CFF"}
                size="md"
              />
            </button>

            {openMenu === "profile" && (
              <div className="absolute right-0 mt-2.5 w-64 bg-white text-[#222325] rounded-2xl shadow-[0_24px_64px_rgba(0,5,61,0.22)] border border-[#E5E8EE] p-4 z-50 animate-dropdown-fade">
                <div className="flex items-center gap-3 pb-3.5 border-b border-[#EFF2F6]">
                  <Avatar
                    name={user?.display_name || "Shivam Tiwari"}
                    initials={user?.avatar_initials || "ST"}
                    color={user?.avatar_color || "#0B5CFF"}
                    size="md"
                  />
                  <div className="text-[14px] font-bold uppercase tracking-wide text-[#00053D] truncate">
                    {user?.display_name || "SHIVAM TIWARI"}
                  </div>
                </div>

                <div className="py-1 divide-y divide-[#EFF2F6] text-[13px] font-medium">
                  <Link
                    href="/workspace"
                    onClick={() => setOpenMenu(null)}
                    className="block py-2.5 hover:text-[#0B5CFF]"
                  >
                    Settings
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onMeetAction("join");
                    }}
                    className="block w-full text-left py-2.5 hover:text-[#0B5CFF]"
                  >
                    Join as Guest
                  </button>
                  <Link
                    href="/workspace"
                    onClick={() => setOpenMenu(null)}
                    className="block py-2.5 hover:text-[#0B5CFF]"
                  >
                    Web App
                  </Link>
                  <Link
                    href="/workspace"
                    onClick={() => setOpenMenu(null)}
                    className="block py-2.5 hover:text-[#0B5CFF]"
                  >
                    Personal Meeting ({user?.formatted_pmi || "842 519 3041"})
                  </Link>
                </div>

                <Link
                  href="/workspace"
                  onClick={() => setOpenMenu(null)}
                  className="mt-2 flex items-center gap-2.5 p-3 rounded-xl bg-[#EAF2FF] hover:bg-[#DCEAFE] transition-colors"
                >
                  <span className="w-8 h-8 rounded-lg bg-[#0B5CFF] text-white flex items-center justify-center shrink-0">
                    <Download className="w-4 h-4" />
                  </span>
                  <span>
                    <span className="block text-[11px] text-[#5E6670]">Open on web</span>
                    <span className="block text-[13px] font-bold text-[#00053D]">
                      Workplace Center
                    </span>
                  </span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger (matches real_mobile_top.png: Meet v + Hamburger) */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className={`lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg ${textColor} ${hoverBg}`}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Click-Only Search Bar Dropdown (matches Image 5) */}
      {openMenu === "search" && (
        <div className="hidden lg:block fixed left-0 right-0 top-[76px] px-8 z-50 pointer-events-none">
          <div className="max-w-[1360px] mx-auto bg-white text-[#222325] rounded-[16px] shadow-[0_24px_64px_rgba(0,5,61,0.22)] border border-[#E5E8EE] p-5 pointer-events-auto animate-dropdown-fade">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-3">
              <div className="flex-1 flex items-center h-11 px-4 rounded-xl border border-[#CBD5E1] focus-within:border-[#0B5CFF]">
                <Search className="w-4 h-4 text-[#5E6670] mr-2.5" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Enter search here..."
                  className="w-full text-[14px] text-[#222325] focus:outline-none"
                  autoFocus
                />
              </div>
              <button
                type="submit"
                className="h-11 px-5 rounded-xl bg-[#0B5CFF] hover:bg-[#0047D6] text-white text-[14px] font-semibold"
              >
                Search
              </button>
            </form>
            <div className="mt-3 divide-y divide-[#EFF2F6]">
              {SEARCH_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    if (s.includes("test")) onMeetAction("join");
                    else router.push("/workspace");
                  }}
                  className="w-full text-left py-2.5 px-2 text-[14px] font-medium text-[#222325] hover:text-[#0B5CFF] hover:bg-[#F5F8FF] rounded-lg transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Click-Only Mega Menus: Products / AI / Solutions (matches Image 3) */}
      {(openMenu === "products" || openMenu === "ai" || openMenu === "solutions") && (
        <div className="hidden lg:block fixed left-0 right-0 top-[76px] px-8 z-50 pointer-events-none">
          <div className="max-w-[1360px] mx-auto bg-white text-[#00053D] rounded-[18px] shadow-[0_24px_64px_rgba(0,5,61,0.22)] border border-[#E5E8EE] overflow-hidden animate-dropdown-fade pointer-events-auto">
            {openMenu === "products" && (
              <div className="grid grid-cols-12 min-h-[380px]">
                <div className="col-span-3 border-r border-[#EFF2F6] p-3 space-y-1 bg-white">
                  {PRODUCTS_MEGA_CATEGORIES.map((cat) => {
                    const active = cat.id === currentProdCat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveProdCat(cat.id)}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-[14px] transition-colors ${
                          active
                            ? "bg-[#EAF2FF] text-[#00053D] font-bold"
                            : "text-[#222325] font-medium hover:bg-[#F5F8FF]"
                        }`}
                      >
                        <span>{cat.label}</span>
                        <ChevronRight className="w-4 h-4 opacity-70" />
                      </button>
                    );
                  })}
                </div>
                <div className="col-span-9 p-8">
                  <h3 className="text-[22px] font-bold text-[#00053D]">
                    {currentProdCat.label}
                  </h3>
                  <p className="mt-1 text-[13px] text-[#5E6670] pb-4 border-b border-[#EFF2F6]">
                    {currentProdCat.description}
                  </p>
                  <div className="mt-6 grid grid-cols-2 gap-x-10 gap-y-4">
                    {currentProdCat.items.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="flex items-center gap-3 text-[14px] font-medium text-[#222325] hover:text-[#0B5CFF] transition-colors"
                      >
                        <span className="w-6 h-6 rounded-md bg-[#E6F0FF] text-[#0B5CFF] flex items-center justify-center shrink-0">
                          <Video className="w-3.5 h-3.5" />
                        </span>
                        <span>{item.label}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {openMenu === "ai" && (
              <div className="grid grid-cols-12 min-h-[310px]">
                <div className="col-span-3 border-r border-[#EFF2F6] p-3 space-y-1 bg-white">
                  {AI_MEGA_CATEGORIES.map((cat) => (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between px-4 py-3 rounded-xl text-[14px] font-semibold bg-[#EAF2FF]/70 text-[#00053D] mb-1"
                    >
                      <span>{cat.label}</span>
                      <ChevronRight className="w-4 h-4 opacity-70" />
                    </div>
                  ))}
                </div>
                <div className="col-span-9 p-8 space-y-6">
                  {AI_MEGA_CATEGORIES.map((cat) => (
                    <div key={cat.id}>
                      <h3 className="text-[19px] font-bold text-[#00053D]">{cat.label}</h3>
                      <p className="text-[13px] text-[#5E6670] mt-0.5">{cat.description}</p>
                      <div className="mt-3 grid grid-cols-2 gap-x-10 gap-y-3">
                        {cat.items.map((item) => (
                          <Link
                            key={item.label}
                            href={item.href}
                            onClick={() => setOpenMenu(null)}
                            className="flex items-center gap-2.5 text-[14px] font-medium text-[#222325] hover:text-[#0B5CFF]"
                          >
                            <Sparkles className="w-4 h-4 text-[#0B5CFF]" />
                            <span>{item.label}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {openMenu === "solutions" && (
              <div className="p-8 grid grid-cols-4 gap-8">
                {SOLUTIONS_MEGA_COLUMNS.map((col) => (
                  <div key={col.heading} className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-[16px] font-bold text-[#00053D] pb-2">
                        <span>{col.heading}</span>
                        <ChevronRight className="w-4 h-4" />
                      </div>
                      {col.subheading && (
                        <div className="text-[12px] text-[#5E6670] mb-2">
                          {col.subheading}
                        </div>
                      )}
                      <ul className="space-y-2.5">
                        {col.links.map((l) => (
                          <li key={l}>
                            <a
                              href="#platform"
                              onClick={() => setOpenMenu(null)}
                              className="text-[14px] text-[#222325] hover:text-[#0B5CFF]"
                            >
                              {l}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                    {col.secondHeading && col.secondLinks && (
                      <div className="pt-2">
                        <div className="text-[15px] font-bold text-[#00053D] mb-2">
                          {col.secondHeading}
                        </div>
                        <ul className="space-y-2.5">
                          {col.secondLinks.map((l) => (
                            <li key={l}>
                              <a
                                href="#platform"
                                onClick={() => setOpenMenu(null)}
                                className="text-[14px] text-[#222325] hover:text-[#0B5CFF]"
                              >
                                {l}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="bg-[#EAF2FF] px-6 py-3.5 flex items-center gap-8 text-[13px]">
              <Link
                href="/workspace"
                onClick={() => setOpenMenu(null)}
                className="flex items-center gap-2.5 text-[#00053D] hover:text-[#0B5CFF]"
              >
                <span className="w-7 h-7 rounded-lg bg-[#0B5CFF] text-white flex items-center justify-center">
                  <Download className="w-3.5 h-3.5" />
                </span>
                <span>
                  <span className="block text-[11px] text-[#5E6670]">Install on desktop</span>
                  <span className="font-bold">Download center</span>
                </span>
              </Link>
              <div className="text-[#00053D]">
                <span className="block text-[11px] text-[#5E6670]">Get in touch</span>
                <span className="font-bold">+1.888.799.9666</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white text-[#00053D] border-b border-[#E2E6EC] px-4 py-4 space-y-3 shadow-xl animate-dropdown-fade">
          <div className="space-y-1 text-[15px] font-semibold">
            <a
              href="#my-notes"
              onClick={() => setMobileOpen(false)}
              className="block py-2 px-2 rounded-lg hover:bg-[#F3F8FF]"
            >
              Products & My Notes
            </a>
            <a
              href="#platform"
              onClick={() => setMobileOpen(false)}
              className="block py-2 px-2 rounded-lg hover:bg-[#F3F8FF]"
            >
              AI & Solutions
            </a>
            <a
              href="#stories"
              onClick={() => setMobileOpen(false)}
              className="block py-2 px-2 rounded-lg hover:bg-[#F3F8FF]"
            >
              Customer Stories
            </a>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#EFF2F6]">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onMeetAction("join");
              }}
              className="h-10 rounded-xl bg-[#F3F8FF] text-[#00053D] text-[13px] font-semibold"
            >
              Join a meeting
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onMeetAction("schedule");
              }}
              className="h-10 rounded-xl bg-[#F3F8FF] text-[#00053D] text-[13px] font-semibold"
            >
              Schedule
            </button>
          </div>
          <Link
            href="/workspace"
            onClick={() => setMobileOpen(false)}
            className="block w-full text-center py-2.5 rounded-xl bg-[#0B5CFF] text-white text-[14px] font-semibold"
          >
            Open Workplace Dashboard
          </Link>
        </div>
      )}
    </header>
  );
}
