"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Copy,
  Grid,
  Search,
  Settings,
  Sparkles,
  Video,
  Calendar,
  LogIn,
  Monitor,
  Menu,
  X,
} from "lucide-react";
import {
  MEET_DROPDOWN_ACTIONS,
  PRIMARY_NAV_ITEMS,
  type DashboardTabId,
  type MeetActionId,
} from "@/config/zoomData";
import type { User } from "@/types/zoom";
import { Avatar } from "@/components/ui/Avatar";
import { ZoomLogo } from "@/components/ui/ZoomLogo";

interface TopNavbarProps {
  user: User | null;
  activeTab: DashboardTabId;
  onSelectTab: (tab: DashboardTabId) => void;
  onMeetAction: (action: MeetActionId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenSettings: () => void;
  onCopyPmi: () => void;
}

const MEET_ICONS: Record<MeetActionId, React.ReactNode> = {
  join: <LogIn className="w-4 h-4 text-[#0B5CFF]" />,
  host: <Video className="w-4 h-4 text-[#FF742E]" />,
  schedule: <Calendar className="w-4 h-4 text-[#0B5CFF]" />,
  pmi: <Monitor className="w-4 h-4 text-[#00053D]" />,
};

export function TopNavbar({
  user,
  activeTab,
  onSelectTab,
  onMeetAction,
  searchQuery,
  onSearchChange,
  onOpenSettings,
  onCopyPmi,
}: TopNavbarProps) {
  const [meetOpen, setMeetOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const meetRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (meetRef.current && !meetRef.current.contains(e.target as Node)) {
        setMeetOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-50 h-[78px] bg-[#00053D] text-white border-b border-white/10">
      <div className="max-w-[1360px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Left: Brand + Primary Nav */}
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center focus:outline-none"
            aria-label="Zoom Landing Home"
            title="Back to zoom.com Landing"
          >
            <ZoomLogo tone="light" showWorkplace />
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[12px] text-[14px] font-medium transition-colors duration-150 ${
                    active
                      ? "bg-white/15 text-white"
                      : "text-white/80 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {item.id === "notes" && <Sparkles className="w-3.5 h-3.5 text-[#7AA8FF]" />}
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-[#0B5CFF] text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right: Search, Meet Dropdown (zoom.com signature), Settings, Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {searchOpen ? (
            <div className="hidden sm:flex items-center bg-white/10 border border-white/20 rounded-[12px] px-3 h-9 w-56 animate-dropdown-fade">
              <Search className="w-4 h-4 text-white/70 shrink-0 mr-2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search meetings or ID..."
                className="bg-transparent text-[13px] text-white placeholder:text-white/55 focus:outline-none w-full"
                autoFocus
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  className="text-white/60 hover:text-white ml-1"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-[10px] text-white/85 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Search meetings"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>
          )}

          {/* Meet ^ Dropdown (matches zoom.com screenshot) */}
          <div className="relative" ref={meetRef}>
            <button
              type="button"
              onClick={() => setMeetOpen((v) => !v)}
              aria-expanded={meetOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] text-[14px] font-medium transition-colors duration-200 ${
                meetOpen ? "bg-white/20 text-white" : "text-white hover:bg-white/10"
              }`}
            >
              <span>Meet</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${
                  meetOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {meetOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2.5 w-64 bg-white text-[#00053D] rounded-2xl shadow-[0_16px_48px_rgba(0,5,61,0.22)] border border-[#E5E8EE] p-2 z-50 animate-dropdown-fade"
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
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onMeetAction("host")}
            className="hidden lg:inline-flex items-center justify-center h-[40px] px-4 rounded-[12px] bg-[#0B5CFF] hover:bg-[#0047D6] text-white text-[14px] font-semibold transition-colors"
          >
            New Meeting
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-[10px] text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            title="Workspace & Device Settings"
            aria-label="Settings"
          >
            <Settings className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="hidden xl:inline-flex items-center justify-center w-9 h-9 rounded-[10px] text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            title="Apps & Help"
            aria-label="Zoom Apps"
          >
            <Grid className="w-[18px] h-[18px]" />
          </button>

          {/* Profile Avatar (ST badge from screenshot) */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              className="flex items-center gap-2 p-1 rounded-full hover:bg-white/10 transition-colors focus:outline-none"
              aria-label="Account profile"
            >
              <Avatar
                name={user?.display_name || "Shivam Thakur"}
                initials={user?.avatar_initials || "ST"}
                color={user?.avatar_color || "#0B5CFF"}
                size="md"
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2.5 w-72 bg-white text-[#222325] rounded-2xl shadow-[0_16px_48px_rgba(0,5,61,0.22)] border border-[#E5E8EE] p-4 z-50 animate-dropdown-fade">
                <div className="flex items-center gap-3 pb-3 border-b border-[#EFF2F6]">
                  <Avatar
                    name={user?.display_name || "Shivam Thakur"}
                    initials={user?.avatar_initials || "ST"}
                    color={user?.avatar_color || "#0B5CFF"}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-[14px] font-semibold truncate">
                        {user?.display_name || "Shivam Thakur"}
                      </p>
                      <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-[#E6F0FF] text-[#0B5CFF]">
                        {user?.account_type || "PRO"}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#5E6670] truncate">
                      {user?.email || "shivam.thakur@zoomworkplace.dev"}
                    </p>
                  </div>
                </div>

                <div className="py-3 border-b border-[#EFF2F6]">
                  <p className="text-[11px] font-medium text-[#5E6670] uppercase tracking-wider">
                    Personal Meeting ID (PMI)
                  </p>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-[14px] font-semibold font-mono text-[#00053D]">
                      {user?.formatted_pmi || "842 519 3041"}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onCopyPmi();
                        setProfileOpen(false);
                      }}
                      className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0B5CFF] hover:underline"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </button>
                  </div>
                </div>

                <div className="pt-2 flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onOpenSettings();
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-[#222325] hover:bg-[#F4F6FA]"
                  >
                    <Settings className="w-4 h-4 text-[#5E6670]" />
                    Profile & Device Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onMeetAction("pmi");
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-[#0B5CFF] hover:bg-[#E6F0FF]/60"
                  >
                    <Video className="w-4 h-4" />
                    Start Personal Meeting Room
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-white hover:bg-white/10"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#00053D] border-t border-white/10 px-4 py-3 space-y-2 animate-dropdown-fade">
          <div className="flex items-center bg-white/10 border border-white/15 rounded-xl px-3 h-9">
            <Search className="w-4 h-4 text-white/70 mr-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search meetings or ID..."
              className="bg-transparent text-[13px] text-white placeholder:text-white/55 focus:outline-none w-full"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRIMARY_NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-[13px] font-medium ${
                  activeTab === item.id ? "bg-[#0B5CFF] text-white" : "bg-white/10 text-white/80"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
