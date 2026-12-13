"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Home,
  MessageSquare,
  MoreHorizontal,
  Search,
  Settings,
  Users,
  Video,
} from "lucide-react";
import { ZoomLogo } from "@/components/ui/ZoomLogo";
import type { User } from "@/types/zoom";

export type WorkplaceRailId = "home" | "chat" | "meetings" | "contacts" | "more";

interface WorkplaceShellProps {
  user: User | null;
  activeRail: WorkplaceRailId;
  onSelectRail?: (id: WorkplaceRailId) => void;
  onOpenSettings?: () => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  inMeeting?: boolean;
  children: React.ReactNode;
}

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
  onOpenSettings,
  searchQuery = "",
  onSearchChange,
  inMeeting = false,
  children,
}: WorkplaceShellProps) {
  const [discoverOpen, setDiscoverOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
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
      }
    };
    const onDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setDiscoverOpen(false);
        setNotifOpen(false);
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
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      {/* Top White Workplace Bar matching app.zoom.us/wc/ (52px) */}
      <header
        ref={headerRef}
        className="h-[52px] px-3 sm:px-4 bg-white border-b border-[#E5E8EE] flex items-center justify-between gap-3 shrink-0 z-40"
      >
        {/* Left: Zoom Workplace + Discover products + Pricing */}
        <div className="flex items-center gap-4 min-w-0">
          <Link href="/" className="flex items-center gap-1.5 shrink-0" title="Back to zoom.com">
            <ZoomLogo tone="blue" />
            <span className="text-[16px] font-medium text-[#222325] tracking-[-0.02em]">
              Workplace
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-4 text-[13px] font-medium text-[#474D57]">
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

          {/* Teal/Blue Square-Rounded User Avatar with orange live camera badge when in meeting */}
          <button
            type="button"
            onClick={onOpenSettings}
            title={user?.display_name || "Shivam Tiwari"}
            className="relative w-7 h-7 rounded-[7px] bg-[#007B83] text-white text-[12px] font-semibold flex items-center justify-center shrink-0"
          >
            {(user?.avatar_initials || "ST").slice(0, 1)}
            {inMeeting && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded bg-[#FF742E] text-white flex items-center justify-center ring-2 ring-white">
                <Video className="w-2 h-2 fill-current" />
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Body: Left Rail + Main Canvas */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Vertical Navigation Rail (64px) */}
        <aside className="hidden sm:flex w-[64px] bg-white border-r border-[#E5E8EE] flex-col items-center justify-between py-2.5 shrink-0 z-30">
          <div className="flex flex-col items-center gap-1 w-full px-1.5">
            {RAIL_ITEMS.map((item) => {
              const active = activeRail === item.id && !inMeeting;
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
                  className={`w-full py-2 rounded-[10px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                    active
                      ? "bg-[#E6F0FF] text-[#0B5CFF]"
                      : "text-[#5E6670] hover:bg-[#F4F6FA] hover:text-[#222325]"
                  }`}
                >
                  {item.icon}
                  <span className="text-[10px] font-medium leading-tight">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="w-full px-1.5">
            <button
              type="button"
              onClick={onOpenSettings}
              className="w-full py-2 rounded-[10px] flex flex-col items-center justify-center gap-0.5 text-[#5E6670] hover:bg-[#F4F6FA] hover:text-[#222325] transition-colors"
            >
              <Settings className="w-[18px] h-[18px]" />
              <span className="text-[10px] font-medium leading-tight">Settings</span>
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}
