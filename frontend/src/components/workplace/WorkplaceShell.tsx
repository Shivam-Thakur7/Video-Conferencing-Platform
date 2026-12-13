"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileSpreadsheet,
  FileText,
  Film,
  Home,
  LayoutGrid,
  ListChecks,
  MessageSquare,
  MoreHorizontal,
  PenTool,
  Presentation,
  Search,
  Settings,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import { ProfilePopover } from "@/components/ui/ProfilePopover";
import { ZoomLogo } from "@/components/ui/ZoomLogo";
import type { User } from "@/types/zoom";

export type WorkplaceRailId = "home" | "chat" | "meetings" | "contacts" | "more";
export type WorkplaceSubViewId = "recordings" | "summaries" | "notes";

interface WorkplaceShellProps {
  user: User | null;
  activeRail: WorkplaceRailId;
  onSelectRail?: (id: WorkplaceRailId) => void;
  onOpenSubView?: (id: WorkplaceSubViewId) => void;
  onOpenSettings?: () => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  inMeeting?: boolean;
  children: React.ReactNode;
}

const MORE_APPS: Array<{
  label: string;
  icon: React.ReactNode;
  color: string;
  targetRail?: WorkplaceRailId;
  subView?: WorkplaceSubViewId;
  href?: string;
}> = [
  { label: "Scheduler", icon: <Calendar className="w-4 h-4" />, color: "bg-blue-50 text-[#0E71EB]", href: "/meeting/schedule" },
  { label: "Hub", icon: <LayoutGrid className="w-4 h-4" />, color: "bg-indigo-50 text-indigo-600", targetRail: "home" },
  { label: "Canvas", icon: <Sparkles className="w-4 h-4" />, color: "bg-violet-50 text-violet-600", subView: "summaries" },
  { label: "Paper", icon: <FileText className="w-4 h-4" />, color: "bg-amber-50 text-amber-600", subView: "notes" },
  { label: "Sheets", icon: <FileSpreadsheet className="w-4 h-4" />, color: "bg-emerald-50 text-emerald-600", subView: "summaries" },
  { label: "Slides", icon: <Presentation className="w-4 h-4" />, color: "bg-orange-50 text-[#FF742E]", subView: "recordings" },
  { label: "Whiteboards", icon: <PenTool className="w-4 h-4" />, color: "bg-sky-50 text-sky-600", subView: "notes" },
  { label: "Clips", icon: <Film className="w-4 h-4" />, color: "bg-rose-50 text-rose-600", subView: "recordings" },
  { label: "Tasks", icon: <ListChecks className="w-4 h-4" />, color: "bg-teal-50 text-teal-600", subView: "notes" },
  { label: "Notes", icon: <FileText className="w-4 h-4" />, color: "bg-purple-50 text-purple-600", subView: "notes" },
];

const RAIL_ITEMS: Array<{
  id: WorkplaceRailId;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: "home", label: "Home", icon: <Home className="w-[18px] h-[18px]" /> },
  { id: "chat", label: "Chat", icon: <MessageSquare className="w-[18px] h-[18px]" /> },
  { id: "meetings", label: "Meetings", icon: <Video className="w-[18px] h-[18px]" /> },
  { id: "contacts", label: "Contacts", icon: <Users className="w-[18px] h-[18px]" /> },
  { id: "more", label: "More", icon: <MoreHorizontal className="w-[18px] h-[18px]" /> },
];

export function WorkplaceShell({
  user,
  activeRail,
  onSelectRail,
  onOpenSubView,
  onOpenSettings,
  searchQuery = "",
  onSearchChange,
  inMeeting = false,
  children,
}: WorkplaceShellProps) {
  const [discoverOpen, setDiscoverOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setDiscoverOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
        setMoreOpen(false);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setDiscoverOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
      if (railRef.current && !railRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
    };
  }, []);

  return (
    <div className="h-screen flex flex-col bg-[#F7F7FA] overflow-hidden">
      {/* Top White Workplace Bar matching app.zoom.us/wc/ (52px) */}
      <header
        ref={headerRef}
        className="h-[52px] px-3 sm:px-4 bg-white flex items-center justify-between gap-3 shrink-0 z-40"
      >
        {/* Left: Zoom Workplace + Discover products + Pricing */}
        <div className="flex items-center gap-4 min-w-0">
          <Link href="/" className="flex items-center gap-1.5 shrink-0" title="Back to zoom.com">
            <ZoomLogo tone="blue" />
            <span className="text-[16px] font-medium text-[#222325] tracking-[-0.02em]">
              Workplace
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-4 text-[13px] font-medium text-[#474D57]">
            <div className="relative">
              <button
                type="button"
                onClick={() => setDiscoverOpen((v) => !v)}
                className="inline-flex items-center gap-1 hover:text-[#0B5CFF] transition-colors"
              >
                <span>Discover products</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {discoverOpen && (
                <div className="absolute left-0 top-8 w-56 rounded-xl bg-white border border-[#E5E8EE] shadow-xl p-2 z-50 text-[#222325]">
                  <Link
                    href="/workspace"
                    onClick={() => setDiscoverOpen(false)}
                    className="block px-3 py-2 rounded-lg text-[13px] hover:bg-[#E6F0FF]"
                  >
                    Zoom Meetings
                  </Link>
                  <Link
                    href="/join"
                    onClick={() => setDiscoverOpen(false)}
                    className="block px-3 py-2 rounded-lg text-[13px] hover:bg-[#E6F0FF]"
                  >
                    Join a Meeting
                  </Link>
                  <Link
                    href="/"
                    onClick={() => setDiscoverOpen(false)}
                    className="block px-3 py-2 rounded-lg text-[13px] hover:bg-[#E6F0FF]"
                  >
                    Zoom.com Overview
                  </Link>
                </div>
              )}
            </div>
            <Link href="/#cta" className="hover:text-[#0B5CFF] transition-colors">
              Pricing
            </Link>
          </div>
        </div>

        {/* Center: History Arrows + Search Ctrl+K pill */}
        <div className="hidden sm:flex items-center gap-2.5 flex-1 max-w-[420px] justify-center">
          <div className="hidden lg:flex items-center gap-1 text-[#78808C]">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="p-1 rounded hover:bg-[#F1F4F6]"
              aria-label="Back"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => window.history.forward()}
              className="p-1 rounded hover:bg-[#F1F4F6]"
              aria-label="Forward"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <Link href="/workspace" className="p-1 rounded hover:bg-[#F1F4F6]" title="Recent">
              <Clock className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex items-center gap-2 h-[32px] px-3 rounded-[8px] bg-[#F1F4F6] border border-transparent focus-within:border-[#0D6BDE] focus-within:bg-white w-full max-w-[260px] transition-colors">
            <Search className="w-3.5 h-3.5 text-[#69707B] shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search  Ctrl+K"
              className="w-full bg-transparent text-[13px] text-[#222325] placeholder:text-[#69707B] focus:outline-none"
            />
          </div>
        </div>

        {/* Right: Admin Center, Download, Upgrade, Bell, Avatar */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <Link
            href="/workspace"
            className="hidden xl:inline-flex text-[13px] font-medium text-[#474D57] hover:text-[#222325] px-2 py-1"
          >
            Admin Center
          </Link>
          <Link
            href="/"
            className="hidden md:inline-flex items-center h-[30px] px-3 rounded-[8px] border border-[#D4DAE3] bg-white hover:bg-[#F4F6FA] text-[13px] font-medium text-[#222325]"
          >
            Download
          </Link>
          <Link
            href="/#cta"
            className="hidden sm:inline-flex items-center h-[30px] px-3.5 rounded-[8px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[13px] font-semibold transition-colors"
          >
            Upgrade
          </Link>

          <div className="relative hidden sm:inline-flex">
            <button
              type="button"
              onClick={() => {
                setDiscoverOpen(false);
                setNotifOpen((v) => !v);
              }}
              className="p-1.5 rounded-lg text-[#5E6670] hover:bg-[#F1F4F6]"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
            </button>
            {notifOpen && (
              <div className="absolute right-0 top-9 w-72 rounded-xl bg-white border border-[#E5E8EE] shadow-xl p-3.5 z-50 text-[#222325]">
                <div className="text-[13px] font-semibold mb-2">Notifications</div>
                <div className="text-[12px] text-[#5E6670] py-3 text-center">
                  You&apos;re all caught up. No new alerts.
                </div>
              </div>
            )}
          </div>

          {/* Teal/Blue Square-Rounded User Avatar with live status badge + ProfilePopover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setDiscoverOpen(false);
                setNotifOpen(false);
                setProfileOpen((v) => !v);
              }}
              title={user?.display_name || "Shivam Thakur"}
              aria-label="profile options"
              className="relative w-7 h-7 rounded-[7px] bg-[#007B83] text-white text-[12px] font-semibold flex items-center justify-center shrink-0"
            >
              {(user?.avatar_initials || "ST").slice(0, 1)}
              {inMeeting ? (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded bg-[#FF742E] text-white flex items-center justify-center ring-2 ring-white">
                  <Video className="w-2 h-2 fill-current" />
                </span>
              ) : (
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#22C55E] ring-2 ring-white" />
              )}
            </button>
            {profileOpen && (
              <ProfilePopover
                user={user}
                onClose={() => setProfileOpen(false)}
              />
            )}
          </div>
        </div>
      </header>

      {/* Body: Left Rail + Main Rounded Content Canvas */}
      <div className="flex-1 flex min-h-0 overflow-hidden bg-[#F7F7FA]">
        {/* Left Vertical Navigation Rail */}
        <aside
          ref={railRef}
          className="relative hidden sm:flex w-[76px] bg-[#F7F7FA] flex-col items-center justify-between py-2 shrink-0 z-30"
        >
          <div className="flex flex-col items-center gap-1 w-full px-1.5">
            {RAIL_ITEMS.map((item) => {
              const active = activeRail === item.id && !inMeeting;
              return (
                <div key={item.id} className="w-full relative">
                  <button
                    type="button"
                    onClick={() => {
                      if (item.id === "more" && !inMeeting) {
                        setMoreOpen((v) => !v);
                        return;
                      }
                      setMoreOpen(false);
                      if (onSelectRail) {
                        onSelectRail(item.id);
                      } else {
                        window.location.href = "/workspace";
                      }
                    }}
                    className={`w-full py-2.5 rounded-[8px] flex flex-col items-center justify-center gap-1 transition-colors ${
                      active || (item.id === "more" && moreOpen)
                        ? "bg-white text-[#222325] shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
                        : "text-[#555B62] hover:bg-black/5 hover:text-[#222325]"
                    }`}
                  >
                    {item.icon}
                    <span className="text-[11px] font-normal leading-tight">{item.label}</span>
                  </button>
                </div>
              );
            })}
          </div>

          {moreOpen && (
            <div className="absolute left-[76px] bottom-16 w-[258px] rounded-[10px] bg-white border border-[#DFE3E8] shadow-[0_12px_32px_rgba(0,0,0,0.12)] p-3 z-50 animate-dropdown-fade">
              <div className="grid grid-cols-3 gap-2">
                {MORE_APPS.map((app) => (
                  <button
                    key={app.label}
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      if (app.href) {
                        window.location.href = app.href;
                      } else if (app.subView && onOpenSubView) {
                        onOpenSubView(app.subView);
                      } else if (app.targetRail && onSelectRail) {
                        onSelectRail(app.targetRail);
                      }
                    }}
                    className="flex flex-col items-center gap-1.5 p-2 rounded-[8px] hover:bg-[#F4F6FA] transition-colors text-center"
                  >
                    <span className={`w-8 h-8 rounded-[8px] flex items-center justify-center ${app.color}`}>
                      {app.icon}
                    </span>
                    <span className="text-[11px] text-[#222325] font-medium leading-tight truncate w-full">
                      {app.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="w-full px-1.5">
            <button
              type="button"
              onClick={onOpenSettings}
              className="w-full py-2.5 rounded-[8px] flex flex-col items-center justify-center gap-1 text-[#555B62] hover:bg-black/5 hover:text-[#222325] transition-colors"
            >
              <Settings className="w-[18px] h-[18px]" />
              <span className="text-[11px] font-normal leading-tight">Settings</span>
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div
          className={`flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden ${
            inMeeting
              ? ""
              : "bg-white rounded-tl-[12px] border-t border-l border-[#E5E8EE]"
          }`}
        >
          {children}
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar (< sm, outside live meeting) */}
      {!inMeeting && (
        <nav
          aria-label="Mobile Workplace Navigation"
          className="sm:hidden h-[56px] px-2 bg-[#F7F7FA] border-t border-[#E5E8EE] grid grid-cols-5 items-center shrink-0 z-30"
        >
          {RAIL_ITEMS.slice(0, 4).map((item) => {
            const active = activeRail === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (onSelectRail) {
                    onSelectRail(item.id);
                  } else {
                    window.location.href = "/workspace";
                  }
                }}
                className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-lg text-[10.5px] ${
                  active ? "text-[#0B5CFF] font-semibold" : "text-[#555B62]"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex flex-col items-center justify-center gap-0.5 py-1 rounded-lg text-[10.5px] text-[#555B62]"
          >
            <Settings className="w-[18px] h-[18px]" />
            <span>Settings</span>
          </button>
        </nav>
      )}
    </div>
  );
}
