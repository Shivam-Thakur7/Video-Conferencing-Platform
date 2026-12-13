"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  Globe,
  Grid,
  LogIn,
  Menu,
  PhoneCall,
  PlusSquare,
  Search,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { ZoomLogo } from "@/components/ui/ZoomLogo";
import { setAuthToken } from "@/lib/api";
import { type MeetActionId } from "@/config/zoomData";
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

const LANDING_MEET_ITEMS: Array<{ id: MeetActionId | "download"; label: string }> = [
  { id: "join", label: "Join a meeting" },
  { id: "host", label: "Host a meeting" },
  { id: "schedule", label: "Schedule a meeting" },
  { id: "download", label: "Download app" },
];

/** Renders the solid Zoom-blue app glyph matching Zoom's 9-dot app switcher. */
function LauncherAppIcon({ label }: { label: string }) {
  switch (label) {
    case "Meetings":
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
          <rect x="2" y="6" width="14" height="12" rx="3" fill="#0B5CFF" />
          <path d="M17.5 10l4.5-2.6v9.2L17.5 14V10z" fill="#0B5CFF" />
        </svg>
      );
    case "Chat":
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
          <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h8A2.5 2.5 0 0 1 16 6.5v5a2.5 2.5 0 0 1-2.5 2.5H8l-3.5 2.5V14A2.5 2.5 0 0 1 3 11.5v-5z" fill="#0B5CFF" />
          <path d="M17.5 9h1A2.5 2.5 0 0 1 21 11.5v4A2.5 2.5 0 0 1 18.5 18H18v2l-2.6-2H12.5A2.5 2.5 0 0 1 10 15.5V15h4a3 3 0 0 0 3-3V9h.5z" fill="#3B82F6" />
        </svg>
      );
    case "Phone":
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
          <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z" fill="#0B5CFF" />
        </svg>
      );
    case "Mail & Calendar":
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
          <rect x="3" y="6" width="18" height="13" rx="2.5" fill="#0B5CFF" />
          <path d="M4.5 7.5L12 13l7.5-5.5" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <circle cx="17.5" cy="6.5" r="3" fill="#ffffff" />
          <circle cx="17.5" cy="6.5" r="2.1" fill="#0B5CFF" />
        </svg>
      );
    case "Scheduler":
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
          <rect x="3" y="5" width="16" height="15" rx="2.5" fill="none" stroke="#0B5CFF" strokeWidth="2" />
          <path d="M3 10h16M7 3v3M15 3v3" stroke="#0B5CFF" strokeWidth="2" strokeLinecap="round" />
          <circle cx="17.5" cy="17.5" r="4.5" fill="#ffffff" stroke="#0B5CFF" strokeWidth="1.8" />
          <path d="M17.5 15.5v2l1.4 1" stroke="#0B5CFF" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "Whiteboard":
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
          <path d="M3.5 6A2.5 2.5 0 0 1 6 3.5h12A2.5 2.5 0 0 1 20.5 6v8.5l-4.5 4.5H6A2.5 2.5 0 0 1 3.5 16.5V6z" fill="#0B5CFF" />
          <path d="M16 14.5h4.5L16 19v-4.5z" fill="#93C5FD" />
        </svg>
      );
    case "Clips":
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="3" fill="#0B5CFF" />
          <polygon points="10,9 16,12 10,15" fill="#ffffff" />
        </svg>
      );
    case "Rooms":
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
          <rect x="4" y="4" width="16" height="10" rx="2" fill="none" stroke="#0B5CFF" strokeWidth="2" />
          <circle cx="9.5" cy="8.5" r="1.5" fill="#0B5CFF" />
          <circle cx="14.5" cy="8.5" r="1.5" fill="#0B5CFF" />
          <path d="M6 19c1.2-2.2 3-3 6-3s4.8.8 6 3" stroke="#0B5CFF" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
          <rect x="4" y="4" width="7" height="7" rx="1.5" fill="#0B5CFF" />
          <rect x="13" y="4" width="7" height="7" rx="1.5" transform="rotate(15 16.5 7.5)" fill="#3B82F6" />
          <rect x="4" y="13" width="7" height="7" rx="1.5" fill="#0B5CFF" />
          <rect x="13" y="13" width="7" height="7" rx="1.5" fill="#0B5CFF" />
        </svg>
      );
  }
}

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
  const [contactSalesOpen, setContactSalesOpen] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);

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
        {/* Left: Hamburger (tablet/laptop matching zoom.com) + Zoom Logo + Desktop Nav Items */}
        <div className="flex items-center gap-3 xl:gap-4 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className={`hidden md:inline-flex xl:hidden items-center justify-center w-9 h-9 rounded-lg ${textColor} ${hoverBg}`}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link href="/" className="shrink-0 flex items-center mr-1 xl:mr-2" aria-label="Zoom Home">
            <ZoomLogo tone={scrolled ? "blue" : "light"} />
          </Link>

          <nav className="hidden xl:flex items-center gap-0.5" aria-label="Primary">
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
            className={`hidden xl:inline-flex items-center justify-center w-10 h-10 rounded-[10px] transition-colors ${textColor} ${
              openMenu === "search" ? activeNavBg : hoverBg
            }`}
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          {/* Language Globe */}
          <div className="relative hidden xl:block">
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

          {/* Meet ^ Dropdown — exact zoom.com 200x160 popover, 4 clean 16px semibold items */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu("meet")}
              aria-expanded={openMenu === "meet"}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1.5 h-[36px] px-2.5 rounded-[8px] text-[14px] font-medium transition-colors duration-200 ${textColor} ${
                openMenu === "meet"
                  ? scrolled
                    ? "bg-[#E6F0FF]"
                    : "bg-[#B4D0F8]/20"
                  : hoverBg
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
                className="fixed inset-x-4 top-[72px] md:inset-x-auto md:top-auto md:left-auto md:right-0 md:absolute md:mt-2.5 md:w-[216px] bg-white text-[#00053D] rounded-[12px] p-3 md:p-2 z-50 animate-dropdown-fade shadow-[0_-9px_75px_rgba(0,0,0,0.2),0_-2.01px_20px_rgba(0,0,0,0.15),0_12px_32px_rgba(0,5,61,0.18)]"
              >
                {LANDING_MEET_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpenMenu(null);
                      if (item.id === "download") {
                        onOpenWorkplace();
                      } else {
                        onMeetAction(item.id);
                      }
                    }}
                    className="w-full h-[38px] flex items-center px-3.5 rounded-[8px] text-left text-[15px] font-semibold leading-4 whitespace-nowrap text-[#00053D] hover:bg-[#E6F0FF] transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/signin"
            onClick={() => setOpenMenu(null)}
            className={`hidden md:inline-flex items-center px-3 py-2 rounded-[10px] text-[14px] font-medium whitespace-nowrap transition-colors ${textColor} ${hoverBg}`}
          >
            Sign In
          </Link>

          <a
            href="#cta"
            onClick={() => setOpenMenu(null)}
            className={`hidden xl:inline-flex px-2.5 py-2 rounded-[10px] text-[14px] font-medium transition-colors ${textColor} ${hoverBg}`}
          >
            Support
          </a>

          {/* Secondary CTA: Contact Sales pill matching zoom.com */}
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              setContactSubmitted(false);
              setContactSalesOpen(true);
            }}
            className="hidden xl:inline-flex items-center justify-center h-[42px] px-4 rounded-[12px] bg-[#E6F0FF] hover:bg-white border border-[#D8E5FA] text-[#00053D] text-[14px] font-semibold leading-none whitespace-nowrap transition-all duration-200"
          >
            Contact Sales
          </button>

          {/* Primary CTA: Open Workplace */}
          <Link
            href="/workspace"
            onClick={() => setOpenMenu(null)}
            className="hidden md:inline-flex items-center justify-center h-[40px] xl:h-[42px] px-3.5 xl:px-4 rounded-[12px] bg-[#0B5CFF] hover:bg-[#0047D6] text-white text-[13.5px] xl:text-[14px] font-semibold leading-none whitespace-nowrap transition-all duration-200"
          >
            Open Workplace
          </Link>

          {/* 9-Dot App Launcher Grid (matches Image 6) */}
          <div className="relative hidden md:block">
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
              <div className="absolute right-0 mt-2.5 w-[356px] max-w-[calc(100vw-24px)] bg-white text-[#00053D] rounded-2xl shadow-[0_24px_64px_rgba(0,5,61,0.22)] border border-[#E5E8EE] p-5 z-50 animate-dropdown-fade">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[15px] font-bold text-[#00053D]">Zoom Workplace</span>
                  <Link
                    href="/workspace"
                    onClick={() => setOpenMenu(null)}
                    className="text-[12.5px] font-medium text-[#5E6670] hover:text-[#0B5CFF]"
                  >
                    View All
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-y-5 gap-x-2 text-center pb-5">
                  {APP_LAUNCHER_WORKPLACE.map((app) => (
                    <Link
                      key={app.label}
                      href={app.href}
                      onClick={() => setOpenMenu(null)}
                      className="flex flex-col items-center gap-1.5 group rounded-xl py-1 hover:bg-[#F4F8FF] transition-colors"
                    >
                      <span className="w-8 h-8 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <LauncherAppIcon label={app.label} />
                      </span>
                      <span className="text-[11.5px] font-medium text-[#222325] leading-tight">
                        {app.label}
                      </span>
                    </Link>
                  ))}
                </div>

                <div className="pt-2 pb-4 border-b border-[#EFF2F6]">
                  <span className="text-[15px] font-bold text-[#00053D]">Business Services</span>
                </div>

                <div className="pt-4">
                  <div className="grid grid-cols-3 gap-2 text-center mb-4">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        onMeetAction("host");
                      }}
                      className="flex flex-col items-center gap-1.5 group"
                    >
                      <span className="w-[42px] h-[42px] rounded-[12px] bg-[#FF742E] group-hover:bg-[#F25F16] text-white flex items-center justify-center shadow-sm transition-colors">
                        <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                          <rect x="3" y="7" width="12" height="10" rx="2.5" fill="#ffffff" />
                          <path d="M16.5 10.5l4.5-2.5v8l-4.5-2.5v-3z" fill="#ffffff" />
                        </svg>
                      </span>
                      <span className="text-[11.5px] font-medium text-[#222325] inline-flex items-center gap-0.5">
                        New Meeting
                        <ChevronDown className="w-3 h-3 text-[#5E6670]" />
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        onMeetAction("join");
                      }}
                      className="flex flex-col items-center gap-1.5 group"
                    >
                      <span className="w-[42px] h-[42px] rounded-[12px] bg-[#0B5CFF] group-hover:bg-[#0047D6] text-white flex items-center justify-center shadow-sm transition-colors">
                        <span className="w-5 h-5 rounded-[5px] bg-white text-[#0B5CFF] text-[16px] font-bold flex items-center justify-center leading-none">
                          +
                        </span>
                      </span>
                      <span className="text-[11.5px] font-medium text-[#222325]">Join</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        onMeetAction("schedule");
                      }}
                      className="flex flex-col items-center gap-1.5 group"
                    >
                      <span className="w-[42px] h-[42px] rounded-[12px] bg-[#0B5CFF] group-hover:bg-[#0047D6] text-white flex items-center justify-center shadow-sm transition-colors">
                        <span className="w-5 h-5 rounded-[4px] bg-white text-[#0B5CFF] flex flex-col items-center justify-center leading-none">
                          <span className="w-full h-[4px] rounded-t-[4px] bg-white/80 border-b border-[#0B5CFF]/30 block" />
                          <span className="text-[10px] font-extrabold tracking-tighter">31</span>
                        </span>
                      </span>
                      <span className="text-[11.5px] font-medium text-[#222325]">Schedule</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      setContactSubmitted(false);
                      setContactSalesOpen(true);
                    }}
                    className="w-full h-[40px] rounded-[10px] bg-[#0B5CFF] hover:bg-[#0047D6] text-white text-[14px] font-semibold transition-colors"
                  >
                    Contact sales
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ST Profile Avatar (visible on mobile/tablet/desktop matching zoom.com) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu("profile")}
              aria-expanded={openMenu === "profile"}
              aria-label="User profile menu"
              className="shrink-0 rounded-full hover:ring-2 hover:ring-white/60 transition-all"
            >
              <Avatar
                name={user?.display_name || "Shivam Thakur"}
                initials={user?.avatar_initials || "ST"}
                color={user?.avatar_color || "#0B5CFF"}
                size="md"
              />
            </button>

            {openMenu === "profile" && (
              <div className="fixed inset-x-4 top-[72px] md:inset-x-auto md:top-auto md:left-auto md:right-0 md:absolute md:mt-2.5 md:w-[272px] bg-white text-[#222325] rounded-[16px] shadow-[0_24px_64px_rgba(0,5,61,0.22)] border border-[#E5E8EE] p-4 md:p-3.5 z-50 animate-dropdown-fade">
                <div className="flex items-center gap-3 p-2.5 rounded-[12px] bg-[#F4F8FF]">
                  <Avatar
                    name={user?.display_name || "Shivam Thakur"}
                    initials={user?.avatar_initials || "ST"}
                    color="#0B5CFF"
                    size="md"
                  />
                  <div className="text-[15px] font-semibold text-[#00053D] truncate">
                    {user?.display_name || "Shivam Thakur"}
                  </div>
                </div>

                <div className="mt-1.5 px-1.5 divide-y divide-[#EFF2F6] text-[14px] font-semibold text-[#222325]">
                  <Link
                    href="/workspace"
                    onClick={() => setOpenMenu(null)}
                    className="block py-2.5 hover:text-[#0B5CFF] transition-colors"
                  >
                    Settings
                  </Link>
                  <Link
                    href="/signin"
                    onClick={() => setOpenMenu(null)}
                    className="block py-2.5 hover:text-[#0B5CFF] transition-colors"
                  >
                    Add Account
                  </Link>
                  <Link
                    href="/workspace"
                    onClick={() => setOpenMenu(null)}
                    className="block py-2.5 hover:text-[#0B5CFF] transition-colors"
                  >
                    Web App
                  </Link>
                  <Link
                    href="/signin"
                    onClick={() => {
                      setAuthToken(null);
                      setOpenMenu(null);
                    }}
                    className="block py-2.5 hover:text-[#0B5CFF] transition-colors"
                  >
                    Sign Out
                  </Link>
                </div>

                <Link
                  href="/workspace"
                  onClick={() => setOpenMenu(null)}
                  className="mt-2.5 flex items-center gap-3 p-3 rounded-[12px] bg-[#F2F6FC] hover:bg-[#E6EFFD] transition-colors"
                >
                  <span className="w-8 h-8 rounded-[8px] bg-[#0B5CFF] text-white flex items-center justify-center shrink-0">
                    <Download className="w-4 h-4" />
                  </span>
                  <span>
                    <span className="block text-[11px] text-[#5E6670] font-normal">
                      Install on desktop
                    </span>
                    <span className="block text-[13.5px] font-bold text-[#00053D]">
                      Download center
                    </span>
                  </span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger (matches real_mobile_top.png: Meet v + Hamburger on < md) */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className={`md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg ${textColor} ${hoverBg}`}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Click-Only Search Bar Dropdown (matches Image 5) */}
      {openMenu === "search" && (
        <div className="hidden xl:block fixed left-0 right-0 top-[76px] px-8 z-50 pointer-events-none">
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

      {/* Mobile & Tablet/Laptop Navigation Drawer (< xl) */}
      {mobileOpen && (
        <div className="xl:hidden bg-white text-[#00053D] border-b border-[#E2E6EC] px-4 py-4 space-y-3 shadow-xl animate-dropdown-fade max-h-[calc(100vh-78px)] overflow-y-auto">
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
            <Link
              href="/signin"
              onClick={() => setMobileOpen(false)}
              className="h-10 rounded-xl bg-[#F3F8FF] text-[#00053D] text-[13px] font-semibold flex items-center justify-center gap-1.5"
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setContactSubmitted(false);
                setContactSalesOpen(true);
              }}
              className="h-10 rounded-xl bg-[#F3F8FF] text-[#00053D] text-[13px] font-semibold"
            >
              Contact Sales
            </button>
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

      {/* Contact Sales Modal */}
      {contactSalesOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setContactSalesOpen(false)}
        >
          <div
            className="w-full max-w-[460px] rounded-[18px] bg-white text-[#232333] p-6 shadow-2xl animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-[20px] font-bold text-[#00053D]">Contact Zoom Sales</h3>
                <p className="mt-1 text-[13px] text-[#5E6670]">
                  Connect with a solutions specialist or call +1.888.799.9666.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setContactSalesOpen(false)}
                aria-label="Close Contact Sales"
                className="p-1.5 rounded-lg text-[#5E6670] hover:bg-[#F3F6FA]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {contactSubmitted ? (
              <div className="mt-5 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-[13.5px] text-emerald-800 space-y-2">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  Request received
                </div>
                <p>
                  Our enterprise team will reach out shortly. Meanwhile you can start an instant meeting in Zoom Workplace.
                </p>
                <Link
                  href="/workspace"
                  onClick={() => setContactSalesOpen(false)}
                  className="inline-flex items-center justify-center h-9 px-4 rounded-lg bg-[#0B5CFF] text-white text-[13px] font-semibold mt-1"
                >
                  Open Workplace
                </Link>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setContactSubmitted(true);
                }}
                className="mt-5 space-y-3"
              >
                <input
                  type="text"
                  required
                  defaultValue={user?.display_name || ""}
                  placeholder="Full name"
                  className="w-full h-10 px-3.5 rounded-[10px] border border-[#D4DAE3] text-[13.5px] focus:outline-none focus:border-[#0B5CFF]"
                />
                <input
                  type="email"
                  required
                  defaultValue={user?.email || ""}
                  placeholder="Work email"
                  className="w-full h-10 px-3.5 rounded-[10px] border border-[#D4DAE3] text-[13.5px] focus:outline-none focus:border-[#0B5CFF]"
                />
                <textarea
                  rows={3}
                  placeholder="Tell us about your team's collaboration needs..."
                  className="w-full p-3 rounded-[10px] border border-[#D4DAE3] text-[13.5px] focus:outline-none focus:border-[#0B5CFF]"
                />
                <div className="flex items-center justify-between pt-1">
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#00053D]">
                    <PhoneCall className="w-3.5 h-3.5 text-[#0B5CFF]" />
                    +1.888.799.9666
                  </span>
                  <button
                    type="submit"
                    className="h-10 px-5 rounded-[10px] bg-[#0B5CFF] hover:bg-[#0047D6] text-white text-[13.5px] font-semibold"
                  >
                    Request a Demo
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
