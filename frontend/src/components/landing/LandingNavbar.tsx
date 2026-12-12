"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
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
  PRODUCTS_MEGA_CATEGORIES,
  SOLUTIONS_MEGA_COLUMNS,
} from "@/config/zoomLandingData";
import type { User } from "@/types/zoom";

interface LandingNavbarProps {
  user: User | null;
  onMeetAction: (action: MeetActionId) => void;
  onOpenWorkplace: () => void;
}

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
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<"products" | "ai" | "solutions" | null>(null);
  const [activeProdCat, setActiveProdCat] = useState(PRODUCTS_MEGA_CATEGORIES[0].id);
  const [meetOpen, setMeetOpen] = useState(false);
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
        setMeetOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMeetOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const textColor = scrolled ? "text-[#00053D]" : "text-white";
  const hoverBg = scrolled ? "hover:bg-[#E6F0FF]" : "hover:bg-white/10";
  const currentProdCat =
    PRODUCTS_MEGA_CATEGORIES.find((c) => c.id === activeProdCat) ||
    PRODUCTS_MEGA_CATEGORIES[0];

  return (
    <header
      ref={navRef}
      onMouseLeave={() => setOpenMenu(null)}
      className={`fixed top-0 inset-x-0 z-50 h-[78px] transition-all duration-200 ${
        scrolled
          ? "bg-white border-b border-[#E5E8EE] shadow-[0_4px_20px_rgba(0,5,61,0.06)]"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-[1440px] mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/" className="shrink-0 flex items-center mr-2" aria-label="Zoom Home">
            <ZoomLogo tone={scrolled ? "blue" : "light"} />
          </Link>

          <nav className="hidden lg:flex items-center gap-0.5" aria-label="Primary">
            <button
              type="button"
              onMouseEnter={() => {
                setMeetOpen(false);
                setOpenMenu("products");
              }}
              onClick={() => setOpenMenu((m) => (m === "products" ? null : "products"))}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[12px] text-[14px] font-medium transition-colors duration-150 ${textColor} ${
                openMenu === "products"
                  ? scrolled
                    ? "bg-[#E6F0FF]"
                    : "bg-white/15"
                  : hoverBg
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
              onMouseEnter={() => {
                setMeetOpen(false);
                setOpenMenu("ai");
              }}
              onClick={() => setOpenMenu((m) => (m === "ai" ? null : "ai"))}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[12px] text-[14px] font-medium transition-colors duration-150 ${textColor} ${
                openMenu === "ai"
                  ? scrolled
                    ? "bg-[#E6F0FF]"
                    : "bg-white/15"
                  : hoverBg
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
              onMouseEnter={() => {
                setMeetOpen(false);
                setOpenMenu("solutions");
              }}
              onClick={() => setOpenMenu((m) => (m === "solutions" ? null : "solutions"))}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[12px] text-[14px] font-medium transition-colors duration-150 ${textColor} ${
                openMenu === "solutions"
                  ? scrolled
                    ? "bg-[#E6F0FF]"
                    : "bg-white/15"
                  : hoverBg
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
              className={`inline-flex items-center px-3 py-2 rounded-[12px] text-[14px] font-medium transition-colors duration-150 ${textColor} ${hoverBg}`}
            >
              Pricing
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenWorkplace}
            title="Search in Workplace"
            aria-label="Search"
            className={`hidden md:inline-flex items-center justify-center w-9 h-9 rounded-[10px] transition-colors ${textColor} ${hoverBg}`}
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            aria-label="Language"
            className={`hidden xl:inline-flex items-center justify-center w-9 h-9 rounded-[10px] transition-colors ${textColor} ${hoverBg}`}
          >
            <Globe className="w-[18px] h-[18px]" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                setMeetOpen((v) => !v);
              }}
              aria-expanded={meetOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] text-[14px] font-medium transition-colors duration-200 ${textColor} ${
                meetOpen ? (scrolled ? "bg-[#E6F0FF]" : "bg-white/15") : hoverBg
              }`}
            >
              <span>Meet</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  meetOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {meetOpen && (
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
                      setMeetOpen(false);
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
                    onClick={() => setMeetOpen(false)}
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
            className={`hidden xl:inline-flex px-2.5 py-2 rounded-[10px] text-[14px] font-medium transition-colors ${textColor} ${hoverBg}`}
          >
            Support
          </a>

          <Link
            href="/workspace"
            className={`hidden sm:inline-flex items-center justify-center h-[44px] px-5 rounded-[12px] text-[14px] font-semibold transition-all duration-300 ${
              scrolled
                ? "bg-[#E6F0FF] hover:bg-[#D5E6FF] text-[#00053D]"
                : "bg-white hover:bg-[#E6F0FF] text-[#00053D]"
            }`}
          >
            Open Workplace
          </Link>

          <button
            type="button"
            onClick={() => onMeetAction("host")}
            className="inline-flex items-center justify-center h-[44px] px-5 rounded-[12px] bg-[#0B5CFF] hover:bg-[#0047D6] text-white text-[14px] font-semibold transition-all duration-300"
          >
            Host Meeting
          </button>

          <Link
            href="/workspace"
            className={`hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-[8px] transition-colors ${textColor} ${hoverBg}`}
            title="Workplace Apps"
            aria-label="Workplace Apps"
          >
            <Grid className="w-[18px] h-[18px]" />
          </Link>

          <Link
            href="/workspace"
            title={`${user?.display_name || "Shivam Tiwari"} — Open Workplace`}
            className="shrink-0 rounded-full hover:ring-2 hover:ring-white/60 transition-all"
          >
            <Avatar
              name={user?.display_name || "Shivam Tiwari"}
              initials={user?.avatar_initials || "ST"}
              color={user?.avatar_color || "#0B5CFF"}
              size="md"
            />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className={`lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg ${textColor} ${hoverBg}`}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {openMenu && (
        <div className="hidden lg:block fixed left-0 right-0 top-[76px] px-8 z-50 pointer-events-none">
          <div
            onMouseLeave={() => setOpenMenu(null)}
            className="max-w-[1180px] mx-auto bg-white text-[#00053D] rounded-[18px] shadow-[0_24px_64px_rgba(0,5,61,0.22)] border border-[#E5E8EE] overflow-hidden animate-dropdown-fade pointer-events-auto"
          >
            {openMenu === "products" && (
              <div className="grid grid-cols-12 min-h-[340px]">
                <div className="col-span-3 border-r border-[#EFF2F6] p-3 space-y-1 bg-[#FAFCFF]">
                  {PRODUCTS_MEGA_CATEGORIES.map((cat) => {
                    const active = cat.id === currentProdCat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onMouseEnter={() => setActiveProdCat(cat.id)}
                        onClick={() => setActiveProdCat(cat.id)}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[14px] font-medium transition-colors ${
                          active
                            ? "bg-[#E6F0FF] text-[#00053D] font-semibold"
                            : "text-[#222325] hover:bg-[#F1F5FA]"
                        }`}
                      >
                        <span>{cat.label}</span>
                        <ChevronRight className="w-4 h-4 opacity-70" />
                      </button>
                    );
                  })}
                </div>
                <div className="col-span-9 p-7">
                  <h3 className="text-[20px] font-bold text-[#00053D]">
                    {currentProdCat.label}
                  </h3>
                  <p className="mt-1 text-[13px] text-[#5E6670] pb-4 border-b border-[#EFF2F6]">
                    {currentProdCat.description}
                  </p>
                  <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-3.5">
                    {currentProdCat.items.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="flex items-center gap-2.5 text-[14px] font-medium text-[#222325] hover:text-[#0B5CFF] transition-colors"
                      >
                        <span className="w-2 h-2 rounded-sm bg-[#0B5CFF]" />
                        <span>{item.label}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {openMenu === "ai" && (
              <div className="grid grid-cols-12 min-h-[290px]">
                <div className="col-span-3 border-r border-[#EFF2F6] p-3 space-y-1 bg-[#FAFCFF]">
                  {AI_MEGA_CATEGORIES.map((cat) => (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[14px] font-medium bg-[#E6F0FF]/60 text-[#00053D] mb-1"
                    >
                      <span>{cat.label}</span>
                      <ChevronRight className="w-4 h-4 opacity-70" />
                    </div>
                  ))}
                </div>
                <div className="col-span-9 p-7 space-y-6">
                  {AI_MEGA_CATEGORIES.map((cat) => (
                    <div key={cat.id}>
                      <h3 className="text-[18px] font-bold text-[#00053D]">{cat.label}</h3>
                      <p className="text-[13px] text-[#5E6670] mt-0.5">{cat.description}</p>
                      <div className="mt-3 grid grid-cols-2 gap-x-8 gap-y-2.5">
                        {cat.items.map((item) => (
                          <Link
                            key={item.label}
                            href={item.href}
                            onClick={() => setOpenMenu(null)}
                            className="flex items-center gap-2 text-[14px] font-medium text-[#222325] hover:text-[#0B5CFF]"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-[#0B5CFF]" />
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
              <div className="p-7 grid grid-cols-4 gap-8">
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
                      <ul className="space-y-2">
                        {col.links.map((l) => (
                          <li key={l}>
                            <a
                              href="#platform"
                              onClick={() => setOpenMenu(null)}
                              className="text-[13px] text-[#222325] hover:text-[#0B5CFF]"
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
                        <ul className="space-y-2">
                          {col.secondLinks.map((l) => (
                            <li key={l}>
                              <a
                                href="#platform"
                                onClick={() => setOpenMenu(null)}
                                className="text-[13px] text-[#222325] hover:text-[#0B5CFF]"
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

            <div className="bg-[#EAF2FF] px-6 py-3 flex items-center gap-8 text-[13px]">
              <Link
                href="/workspace"
                onClick={() => setOpenMenu(null)}
                className="flex items-center gap-2.5 text-[#00053D] hover:text-[#0B5CFF]"
              >
                <span className="w-7 h-7 rounded-lg bg-[#0B5CFF] text-white flex items-center justify-center">
                  <Download className="w-3.5 h-3.5" />
                </span>
                <span>
                  <span className="block text-[11px] text-[#5E6670]">Open web app</span>
                  <span className="font-semibold">Workplace Dashboard</span>
                </span>
              </Link>
              <div className="text-[#00053D]">
                <span className="block text-[11px] text-[#5E6670]">Get in touch</span>
                <span className="font-semibold">+1.888.799.9666</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {mobileOpen && (
        <div className="lg:hidden bg-white text-[#00053D] border-b border-[#E2E6EC] px-4 py-4 space-y-3 shadow-xl animate-dropdown-fade">
          <div className="grid grid-cols-2 gap-2">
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
