"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  Info,
  Link2,
  MessageCircle,
  Monitor,
  Play,
  Search,
  Star,
} from "lucide-react";
import { ZoomLogo } from "@/components/ui/ZoomLogo";
import {
  DEFAULT_MEETING_SETTINGS,
  TIMEZONE_OPTIONS,
} from "@/config/zoomData";
import { api, buildInviteUrl, formatZoomInvitation } from "@/lib/api";
import type { Meeting, MeetingSettings, User } from "@/types/zoom";

const SIDEBAR_PRODUCTS: Array<{
  label: string;
  href: string;
  badge?: string;
  external?: boolean;
  active?: boolean;
}> = [
  { label: "AI", href: "/workspace", badge: "New", external: true },
  { label: "Meetings", href: "/meeting/schedule", active: true },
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
  { label: "Scheduler", href: "/workspace", external: true },
  { label: "Discover More Products", href: "/" },
];

const SIDEBAR_GROUPS = ["My Account", "Admin", "Support"];

const TIME_OPTIONS = [
  "12:00",
  "12:30",
  "1:00",
  "1:30",
  "2:00",
  "2:30",
  "3:00",
  "3:30",
  "4:00",
  "4:30",
  "5:00",
  "5:30",
  "6:00",
  "6:30",
  "7:00",
  "7:30",
  "8:00",
  "8:30",
  "9:00",
  "9:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
];
const HOUR_OPTIONS = [0, 1, 2, 3, 4, 5, 6];
const MINUTE_OPTIONS = [0, 15, 30, 40, 45];
const RECURRENCE_OPTIONS = ["Daily", "Weekly", "Monthly", "No Fixed Time"];

const FOOTER_COLUMNS = [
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

function getInitialDateTime() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function to24Hour(time12: string, unit: "AM" | "PM"): string {
  const [hStr, mStr] = time12.split(":");
  let h = Number(hStr);
  if (unit === "PM" && h !== 12) h += 12;
  if (unit === "AM" && h === 12) h = 0;
  return `${String(h).padStart(2, "0")}:${mStr}`;
}

export default function ScheduleMeetingPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [openMenu, setOpenMenu] = useState<"host" | "webapp" | "profile" | null>(
    null
  );
  const [expandedGroup, setExpandedGroup] = useState<Record<string, boolean>>({});
  const headerRef = useRef<HTMLElement>(null);

  // Form state matching live zoom.us/meeting/schedule
  const [topic, setTopic] = useState("My Meeting");
  const [showDesc, setShowDesc] = useState(false);
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("11:00");
  const [startUnit, setStartUnit] = useState<"AM" | "PM">("AM");
  const [durationHours, setDurationHours] = useState(0);
  const [durationMinutes, setDurationMinutes] = useState(40);
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrence, setRecurrence] = useState("Weekly");
  const [repeatEvery, setRepeatEvery] = useState(1);
  const [invitees, setInvitees] = useState("");
  const [usePmi, setUsePmi] = useState(false);
  const [template, setTemplate] = useState("");
  const [passcode, setPasscode] = useState("G96NeX");
  const [autoZoomAi, setAutoZoomAi] = useState(false);
  const [autoQuestions, setAutoQuestions] = useState(false);
  const [autoSummary, setAutoSummary] = useState(false);
  const [allowMyNotes, setAllowMyNotes] = useState(true);
  const [myNotesScope, setMyNotesScope] = useState<"org" | "all">("all");
  const [allowMeetingChat, setAllowMeetingChat] = useState(true);
  const [showOptions, setShowOptions] = useState(false);
  const [joinBeforeHost, setJoinBeforeHost] = useState(true);
  const [autoRecord, setAutoRecord] = useState(false);
  const [geoBlock, setGeoBlock] = useState(false);
  const [interpretation, setInterpretation] = useState(false);
  const [settings, setSettings] = useState<MeetingSettings>({
    ...DEFAULT_MEETING_SETTINGS,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMeeting, setSavedMeeting] = useState<Meeting | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);

  useEffect(() => {
    setDate(getInitialDateTime());
    api
      .getDashboard()
      .then((d) => {
        setUser(d.user);
        if (d.user.timezone) setTimezone(d.user.timezone);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const totalMinutes = useMemo(() => {
    const total = durationHours * 60 + durationMinutes;
    return total > 0 ? total : 40;
  }, [durationHours, durationMinutes]);

  const handleInstantHost = async (
    mode: "video_off" | "video_on" | "share_only"
  ) => {
    setOpenMenu(null);
    try {
      const created = await api.createMeeting({
        topic: `${user?.display_name || "Shivam Tiwari"}'s Zoom Meeting`,
        meeting_type: 1,
        duration_minutes: 45,
        settings: { host_video: mode === "video_on" },
      });
      const qs = new URLSearchParams({
        host: "true",
        name: user?.display_name || "Shivam Tiwari",
      });
      if (mode === "video_off") qs.set("video", "off");
      if (mode === "share_only") {
        qs.set("video", "off");
        qs.set("share", "true");
      }
      router.push(`/meeting/${created.meeting_number}?${qs.toString()}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not start instant meeting."
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!topic.trim()) {
      setError("Please enter a meeting topic.");
      return;
    }

    setSubmitting(true);
    try {
      const time24 = to24Hour(startTime, startUnit);
      const startIso = date
        ? new Date(`${date}T${time24}`).toISOString()
        : new Date(Date.now() + 30 * 60 * 1000).toISOString();
      const created = await api.createMeeting({
        topic: topic.trim(),
        agenda: description.trim() || undefined,
        meeting_type: isRecurring ? 3 : 2,
        start_time: startIso,
        duration_minutes: totalMinutes,
        timezone,
        passcode: passcode.trim() || undefined,
        use_pmi: usePmi,
        settings,
      });
      setSavedMeeting(created);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to schedule meeting."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const userInitial = (user?.display_name || "S").charAt(0).toUpperCase();

  return (
    <div
      style={{ fontFamily: "var(--font-portal)" }}
      className="min-h-screen flex flex-col bg-white text-[#232333] text-[14px] leading-[20px] font-normal tracking-[-0.005em]"
    >
      {/* Top Black Resource Bar (40px, #00031F) matching live Zoom */}
      <div className="hidden md:flex h-[40px] bg-[#00031F] text-white px-6 items-center justify-end gap-5 text-[12px] font-semibold">
        <button
          type="button"
          className="inline-flex items-center gap-1.5 hover:text-[#9FC5FF] transition-colors"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Search</span>
        </button>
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

      {/* Main White Portal Header (64px) matching live Zoom */}
      <header
        ref={headerRef}
        className="h-[64px] px-4 sm:px-6 bg-white border-b border-[#ECEEF2] flex items-center justify-between gap-4 sticky top-0 z-40"
      >
        <div className="flex items-center gap-7 min-w-0">
          <Link href="/" aria-label="Zoom Home" className="shrink-0">
            <ZoomLogo tone="blue" />
          </Link>
          <nav className="hidden lg:flex items-center gap-6 text-[12px] font-semibold text-[#3F4552] leading-[64px]">
            <Link href="/" className="hover:text-[#0B5CFF]">
              Products
            </Link>
            <Link href="/" className="hover:text-[#0B5CFF]">
              Solutions
            </Link>
            <Link href="/" className="hover:text-[#0B5CFF]">
              Resources
            </Link>
            <Link href="/#cta" className="hover:text-[#0B5CFF] whitespace-nowrap">
              Plans &amp; Pricing
            </Link>
          </nav>
        </div>

        <nav className="flex items-center gap-4 sm:gap-5 text-[12px] font-semibold text-[#232333] leading-[64px] shrink-0">
          <Link
            href="/meeting/schedule"
            className="hidden sm:inline-block hover:text-[#0B5CFF]"
          >
            Schedule
          </Link>
          <Link href="/join" className="hover:text-[#0B5CFF]">
            Join
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === "host" ? null : "host"))}
              className="inline-flex items-center gap-1 hover:text-[#0B5CFF]"
            >
              <span>Host</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {openMenu === "host" && (
              <div className="absolute right-0 top-[calc(100%+10px)] w-[176px] rounded-[10px] bg-white border border-[#E5E8EE] shadow-xl py-1.5 z-50 text-[13px] font-medium">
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

          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((m) => (m === "webapp" ? null : "webapp"))
              }
              className="inline-flex items-center gap-1 hover:text-[#0B5CFF] whitespace-nowrap"
            >
              <span>Web App</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {openMenu === "webapp" && (
              <div className="absolute right-0 top-[calc(100%+10px)] w-[184px] rounded-[10px] bg-white border border-[#E5E8EE] shadow-xl py-1.5 z-50 text-[13px] font-medium">
                <Link
                  href="/workspace"
                  className="block px-4 py-2 hover:bg-[#F3F8FF] hover:text-[#0B5CFF]"
                >
                  Open Workplace
                </Link>
                <Link
                  href="/join"
                  className="block px-4 py-2 hover:bg-[#F3F8FF] hover:text-[#0B5CFF]"
                >
                  Join a Meeting
                </Link>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((m) => (m === "profile" ? null : "profile"))
              }
              aria-label="Profile options"
              className="w-[30px] h-[30px] rounded-[6px] bg-[#007B83] text-white text-[13px] font-semibold flex items-center justify-center"
            >
              {userInitial}
            </button>
            {openMenu === "profile" && (
              <div className="absolute right-0 top-[calc(100%+10px)] w-[220px] rounded-[12px] bg-white border border-[#E5E8EE] shadow-xl p-3 z-50">
                <div className="text-[13.5px] font-semibold text-[#222325] truncate">
                  {user?.display_name || "Shivam Tiwari"}
                </div>
                <div className="text-[12px] text-[#6E7680] truncate pb-2 mb-2 border-b border-[#ECEEF2]">
                  {user?.email || "shivam.tiwari@zoomclone.local"}
                </div>
                <Link
                  href="/workspace"
                  className="block px-2 py-1.5 rounded-lg text-[13px] hover:bg-[#F3F8FF] hover:text-[#0B5CFF]"
                >
                  Open Workplace
                </Link>
              </div>
            )}
          </div>
        </nav>
      </header>

      {/* Main Layout: 300px Left Sidebar + Content Body */}
      <div className="flex-1 flex min-w-0">
        {/* Left Sidebar (300px, bg #F7F7FA) matching live Zoom */}
        <aside className="hidden lg:flex w-[300px] shrink-0 bg-[#F7F7FA] py-2 flex-col justify-start">
          <Link
            href="/workspace"
            className="mx-2 px-4 py-2 rounded-[8px] text-[14px] text-[#232333] hover:bg-[#ECEFF5]"
          >
            Home
          </Link>

          <div className="mt-2 px-6 py-1.5 text-[12px] text-[#7D828C]">
            My Products
          </div>

          <div className="flex flex-col">
            {SIDEBAR_PRODUCTS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`mx-2 px-4 py-2 rounded-[8px] flex items-center justify-between text-[14px] transition-colors ${
                  item.active
                    ? "bg-[#E9F2FF] text-[#0B5CFF] font-normal"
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
            ))}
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

          {/* Upgrade to Pro pill button matching live Zoom */}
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

        {/* Main Content Body (padding 32px) */}
        <main className="flex-1 min-w-0 p-5 sm:p-8 bg-white">
          <Link
            href="/workspace"
            className="inline-flex items-center gap-1 text-[14px] text-[#0D6BDE] hover:underline"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Meetings</span>
          </Link>

          {savedMeeting ? (
            <div className="mt-5 max-w-[820px] space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#ECEEF2]">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full mb-2">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Meeting scheduled &amp; saved
                  </div>
                  <h1 className="text-[20px] font-semibold text-[#222325]">
                    {savedMeeting.topic}
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await api.startMeeting(savedMeeting.meeting_number).catch(() => {});
                    router.push(
                      `/meeting/${savedMeeting.meeting_number}?host=true&name=${encodeURIComponent(
                        user?.display_name || "Shivam Tiwari"
                      )}`
                    );
                  }}
                  className="inline-flex items-center gap-2 h-[34px] px-4 rounded-[12px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[14px] font-medium"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Start this Meeting
                </button>
              </div>

              <dl className="divide-y divide-[#ECEEF2] text-[14px]">
                <div className="py-3 grid sm:grid-cols-[170px_1fr] gap-2">
                  <dt className="text-[#5E6670]">Time</dt>
                  <dd>
                    {new Date(savedMeeting.start_time).toLocaleString()} (
                    {savedMeeting.timezone}) • {savedMeeting.duration_minutes} min
                  </dd>
                </div>
                <div className="py-3 grid sm:grid-cols-[170px_1fr] gap-2">
                  <dt className="text-[#5E6670]">Meeting ID</dt>
                  <dd className="font-mono">
                    {savedMeeting.formatted_meeting_number}
                  </dd>
                </div>
                <div className="py-3 grid sm:grid-cols-[170px_1fr] gap-2">
                  <dt className="text-[#5E6670]">Passcode</dt>
                  <dd className="font-mono">{savedMeeting.passcode}</dd>
                </div>
                <div className="py-3 grid sm:grid-cols-[170px_1fr] gap-2 items-center">
                  <dt className="text-[#5E6670]">Invite Link</dt>
                  <dd className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-[13px] font-mono text-[#0D6BDE] break-all">
                      <Link2 className="w-3.5 h-3.5 shrink-0" />
                      {buildInviteUrl(savedMeeting)}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(
                          buildInviteUrl(savedMeeting)
                        );
                        setCopiedUrl(true);
                        setTimeout(() => setCopiedUrl(false), 1800);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] border border-[#C1C6CE] text-[12px] hover:bg-[#F4F6FA]"
                    >
                      {copiedUrl ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedUrl ? "Copied" : "Copy Link"}
                    </button>
                  </dd>
                </div>
              </dl>

              <div className="rounded-[12px] bg-[#F7F7FA] border border-[#E2E6EC] p-4">
                <pre className="whitespace-pre-wrap text-[12.5px] font-mono leading-relaxed">
                  {formatZoomInvitation(savedMeeting)}
                </pre>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(
                      formatZoomInvitation(savedMeeting)
                    );
                    setCopiedInvite(true);
                    setTimeout(() => setCopiedInvite(false), 1800);
                  }}
                  className="mt-3 h-[32px] px-3.5 rounded-[12px] bg-[#F1F4F6] hover:bg-[#E4E9EF] text-[#0D6BDE] text-[13px] font-medium inline-flex items-center gap-1.5"
                >
                  {copiedInvite ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedInvite ? "Copied Invitation" : "Copy Invitation"}
                </button>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setSavedMeeting(null)}
                  className="h-[32px] px-3.5 rounded-[12px] bg-[#F1F4F6] text-[#0D6BDE] text-[14px]"
                >
                  Schedule Another
                </button>
                <Link
                  href="/workspace"
                  className="h-[32px] px-3.5 rounded-[12px] bg-[#0D6BDE] text-white text-[14px] inline-flex items-center"
                >
                  Back to Workplace
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 pb-12">
              <h1 className="text-[20px] leading-[22px] font-semibold text-[#222325] mb-8">
                Schedule Meeting
              </h1>

              <div className="space-y-6">
                {/* 1. Topic */}
                <FormRow label="Topic" required>
                  <div className="flex flex-col items-start gap-2.5">
                    <input
                      id="sched-topic"
                      type="text"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="block w-full max-w-[490px] h-[32px] px-[11px] rounded-[12px] border border-[#C1C6CE] text-[14px] text-[#222325] focus:outline-none focus:border-[#0D6BDE]"
                      required
                    />
                    {!showDesc ? (
                      <button
                        type="button"
                        onClick={() => setShowDesc(true)}
                        className="text-[14px] leading-[18px] text-[#0D6BDE] hover:underline font-normal"
                      >
                        + Add Description
                      </button>
                    ) : (
                      <textarea
                        rows={3}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Add Description"
                        className="block w-full max-w-[490px] px-[11px] py-2 rounded-[12px] border border-[#C1C6CE] text-[14px] text-[#222325] placeholder:text-[#8E95A0] focus:outline-none focus:border-[#0D6BDE] resize-y"
                      />
                    )}
                  </div>
                </FormRow>

                {/* 2. When */}
                <FormRow label="When">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        id="sched-date"
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-[180px] h-[32px] px-2.5 rounded-[12px] border border-[#C1C6CE] text-[14px] focus:outline-none focus:border-[#0D6BDE]"
                      />
                      <select
                        aria-label="Select start time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-[120px] h-[32px] px-2.5 rounded-[12px] border border-[#C1C6CE] bg-white text-[14px] focus:outline-none focus:border-[#0D6BDE]"
                      >
                        {TIME_OPTIONS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Select start time unit"
                        value={startUnit}
                        onChange={(e) =>
                          setStartUnit(e.target.value as "AM" | "PM")
                        }
                        className="w-[82px] h-[32px] px-2.5 rounded-[12px] border border-[#C1C6CE] bg-white text-[14px] focus:outline-none focus:border-[#0D6BDE]"
                      >
                        <option value="AM">AM</option>
                        <option value="PM">PM</option>
                      </select>
                    </div>
                    <div className="inline-flex flex-wrap items-center gap-3 px-3 py-1.5 rounded-[10px] bg-[#F5F7FA] text-[12.5px] text-[#4E5560] max-w-[490px] w-full justify-between">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#5E6670]" />
                        Let your invitee pick a time instead.
                      </span>
                      <button
                        type="button"
                        className="text-[#0D6BDE] hover:underline font-medium inline-flex items-center gap-1"
                      >
                        Share booking link
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </FormRow>

                {/* 3. Duration + Basic Plan Warning Banner */}
                <FormRow label="Duration">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-[14px]">
                      <select
                        aria-label="Duration hours"
                        value={durationHours}
                        onChange={(e) => setDurationHours(Number(e.target.value))}
                        className="w-[100px] h-[32px] px-2.5 rounded-[12px] border border-[#C1C6CE] bg-white focus:outline-none focus:border-[#0D6BDE]"
                      >
                        {HOUR_OPTIONS.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                      <span className="text-[#454C58] mr-2">hr</span>
                      <select
                        aria-label="Duration minutes"
                        value={durationMinutes}
                        onChange={(e) =>
                          setDurationMinutes(Number(e.target.value))
                        }
                        className="w-[100px] h-[32px] px-2.5 rounded-[12px] border border-[#C1C6CE] bg-white focus:outline-none focus:border-[#0D6BDE]"
                      >
                        {MINUTE_OPTIONS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                      <span className="text-[#454C58]">min</span>
                    </div>

                    <div className="max-w-[810px] rounded-[12px] bg-[#FFF9F2] border border-[#E1BD93] p-4 flex items-start gap-2.5 text-[14px] leading-[20px] text-[#222325]">
                      <AlertTriangle className="w-4 h-4 text-[#B76E00] shrink-0 mt-0.5" />
                      <div>
                        You can schedule meetings for up to 40 minutes each with
                        your current Basic plan. Need more time?{" "}
                        <Link
                          href="/#cta"
                          className="text-[#0D6BDE] hover:underline font-medium"
                        >
                          Upgrade to Zoom Workplace Pro
                        </Link>
                      </div>
                    </div>
                  </div>
                </FormRow>

                {/* 4. Time Zone */}
                <FormRow label="Time Zone">
                  <select
                    id="sched-tz"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full max-w-[490px] h-[32px] px-2.5 rounded-[12px] border border-[#C1C6CE] bg-white text-[14px] focus:outline-none focus:border-[#0D6BDE]"
                  >
                    {TIMEZONE_OPTIONS.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </select>
                </FormRow>

                {/* 5. Recurring meeting */}
                <FormRow label="">
                  <div className="space-y-2.5">
                    <label className="inline-flex items-center gap-2 text-[14px] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={isRecurring}
                        onChange={(e) => setIsRecurring(e.target.checked)}
                        className="w-4 h-4 accent-[#0D6BDE] rounded"
                      />
                      <span>Recurring meeting</span>
                    </label>
                    {isRecurring && (
                      <div className="max-w-[490px] rounded-[12px] bg-[#F7F7FA] border border-[#E2E6EC] p-3.5 grid sm:grid-cols-2 gap-3 text-[13px]">
                        <div>
                          <label className="block text-[#5E6670] mb-1">
                            Recurrence
                          </label>
                          <select
                            value={recurrence}
                            onChange={(e) => setRecurrence(e.target.value)}
                            className="w-full h-[32px] px-2.5 rounded-[10px] border border-[#C1C6CE] bg-white"
                          >
                            {RECURRENCE_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                        {recurrence !== "No Fixed Time" && (
                          <div>
                            <label className="block text-[#5E6670] mb-1">
                              Repeat every
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={15}
                              value={repeatEvery}
                              onChange={(e) =>
                                setRepeatEvery(Number(e.target.value) || 1)
                              }
                              className="w-full h-[32px] px-2.5 rounded-[10px] border border-[#C1C6CE] bg-white"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </FormRow>

                {/* 6. Invitees + Calendar Warning Banner */}
                <FormRow label="Invitees">
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={invitees}
                      onChange={(e) => setInvitees(e.target.value)}
                      placeholder="Enter user names or email addresses"
                      className="w-full max-w-[490px] h-[32px] px-[11px] rounded-[12px] border border-[#C1C6CE] text-[14px] placeholder:text-[#8E95A0] focus:outline-none focus:border-[#0D6BDE]"
                    />
                    <div className="max-w-[810px] rounded-[12px] bg-[#FFF9F2] border border-[#E1BD93] p-4 flex items-start gap-2.5 text-[14px] leading-[20px] text-[#222325]">
                      <AlertTriangle className="w-4 h-4 text-[#B76E00] shrink-0 mt-0.5" />
                      <div>
                        Participants won&apos;t receive this meeting invite until
                        your calendar is connected.{" "}
                        <button
                          type="button"
                          className="text-[#0D6BDE] hover:underline font-medium"
                        >
                          Connect calendar
                        </button>
                      </div>
                    </div>
                  </div>
                </FormRow>

                {/* 7. Meeting ID */}
                <FormRow label="Meeting ID">
                  <div className="flex flex-wrap gap-6 text-[14px]">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="meetingIdMode"
                        checked={!usePmi}
                        onChange={() => setUsePmi(false)}
                        className="accent-[#0D6BDE]"
                      />
                      <span>Generate Automatically</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="meetingIdMode"
                        checked={usePmi}
                        onChange={() => setUsePmi(true)}
                        className="accent-[#0D6BDE]"
                      />
                      <span>
                        Personal Meeting ID{" "}
                        <span className="text-[#4E5560]">
                          {user?.formatted_pmi || "842 519 3041"}
                        </span>
                      </span>
                    </label>
                  </div>
                </FormRow>

                {/* 8. Template */}
                <FormRow label="Template">
                  <select
                    aria-label="Template"
                    value={template}
                    onChange={(e) => setTemplate(e.target.value)}
                    className="w-full max-w-[490px] h-[32px] px-2.5 rounded-[12px] border border-[#C1C6CE] bg-white text-[14px] text-[#5E6670] focus:outline-none focus:border-[#0D6BDE]"
                  >
                    <option value="">Select a template</option>
                    <option value="weekly_sync">Weekly Team Sync</option>
                    <option value="client_demo">Client Demo &amp; Q&amp;A</option>
                  </select>
                </FormRow>

                {/* 9. Whiteboard */}
                <FormRow
                  label={
                    <span className="inline-flex items-center gap-1">
                      Whiteboard
                      <Info className="w-3.5 h-3.5 text-[#7B818C]" />
                    </span>
                  }
                >
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 h-[30px] px-3 rounded-[8px] bg-[#EBF3FF] hover:bg-[#DCEAFF] text-[#0D6BDE] text-[13px] font-medium"
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    Add Whiteboard
                  </button>
                </FormRow>

                {/* 10. Docs */}
                <FormRow label="Docs">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 h-[30px] px-3 rounded-[8px] bg-[#EBF3FF] hover:bg-[#DCEAFF] text-[#0D6BDE] text-[13px] font-medium"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Add Docs
                  </button>
                </FormRow>

                {/* 11. Security */}
                <FormRow label="Security">
                  <div className="space-y-3 text-[14px]">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-2 text-[#7B818C]">
                          <input
                            type="checkbox"
                            checked
                            disabled
                            className="w-4 h-4 accent-[#94B9F2]"
                          />
                          <span>Passcode</span>
                        </label>
                        <input
                          type="text"
                          aria-label="Passcode"
                          value={passcode}
                          onChange={(e) => setPasscode(e.target.value)}
                          className="w-[155px] h-[32px] px-[11px] rounded-[12px] border border-[#C1C6CE] text-[14px] focus:outline-none focus:border-[#0D6BDE]"
                        />
                      </div>
                      <p className="text-[12.5px] text-[#6E7680] mt-1 pl-6">
                        Only users who have the invite link or passcode can join
                        the meeting
                      </p>
                    </div>
                    <div>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.waiting_room}
                          onChange={() =>
                            setSettings((s) => ({
                              ...s,
                              waiting_room: !s.waiting_room,
                            }))
                          }
                          className="w-4 h-4 accent-[#0D6BDE]"
                        />
                        <span>Waiting Room</span>
                      </label>
                      <p className="text-[12.5px] text-[#6E7680] mt-1 pl-6">
                        Only users admitted by the host can join the meeting
                      </p>
                    </div>
                  </div>
                </FormRow>

                <hr className="border-[#ECEEF2]" />

                {/* 12. Zoom AI */}
                <FormRow label="Zoom AI">
                  <div className="space-y-2.5 text-[14px]">
                    <div className="font-semibold text-[#222325]">Zoom AI</div>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoZoomAi}
                        onChange={(e) => {
                          const v = e.target.checked;
                          setAutoZoomAi(v);
                          setAutoQuestions(v);
                          setAutoSummary(v);
                        }}
                        className="w-4 h-4 accent-[#0D6BDE]"
                      />
                      <span>Automatically start Zoom AI</span>
                      <Info className="w-3.5 h-3.5 text-[#7B818C]" />
                    </label>
                    <div className="pl-6 space-y-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={autoQuestions}
                          onChange={(e) => setAutoQuestions(e.target.checked)}
                          className="w-4 h-4 accent-[#0D6BDE]"
                        />
                        <span>Automatically start meeting questions</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={autoSummary}
                          onChange={(e) => setAutoSummary(e.target.checked)}
                          className="w-4 h-4 accent-[#0D6BDE]"
                        />
                        <span>Automatically start meeting summary</span>
                      </label>
                    </div>
                    <p className="text-[13px] text-[#4E5560]">
                      <button
                        type="button"
                        className="text-[#0D6BDE] hover:underline"
                      >
                        Enable and auto-start
                      </button>{" "}
                      summaries and questions for this and all future meetings.
                    </p>
                  </div>
                </FormRow>

                {/* 13. Workflow */}
                <FormRow label="Workflow">
                  <button
                    type="button"
                    className="text-[14px] text-[#0D6BDE] hover:underline"
                  >
                    Attach workflow to this meeting
                  </button>
                </FormRow>

                {/* 14. My Notes */}
                <FormRow label="My Notes">
                  <div className="space-y-2 text-[14px]">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={allowMyNotes}
                        onChange={(e) => setAllowMyNotes(e.target.checked)}
                        className="w-4 h-4 accent-[#0D6BDE]"
                      />
                      <span>
                        Allow participants to transcribe meeting with My Notes
                      </span>
                    </label>
                    <div className="pl-6 space-y-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="notesScope"
                          checked={myNotesScope === "org"}
                          onChange={() => setMyNotesScope("org")}
                          className="accent-[#0D6BDE]"
                        />
                        <span>Only participants in your organization</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="notesScope"
                          checked={myNotesScope === "all"}
                          onChange={() => setMyNotesScope("all")}
                          className="accent-[#0D6BDE]"
                        />
                        <span>All participants</span>
                      </label>
                    </div>
                  </div>
                </FormRow>

                {/* 15. Meeting chat */}
                <FormRow label="Meeting chat">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-[14px]">
                    <input
                      type="checkbox"
                      checked={allowMeetingChat}
                      onChange={(e) => setAllowMeetingChat(e.target.checked)}
                      className="w-4 h-4 accent-[#0D6BDE]"
                    />
                    <span>
                      Allow users to access meeting chats before and after the
                      meeting
                    </span>
                  </label>
                </FormRow>

                {/* 16. Video */}
                <FormRow label="Video">
                  <div className="space-y-2.5 text-[14px]">
                    <div className="flex items-center gap-8">
                      <span className="w-24">Host</span>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="hostVideo"
                          checked={settings.host_video}
                          onChange={() =>
                            setSettings((s) => ({ ...s, host_video: true }))
                          }
                          className="accent-[#0D6BDE]"
                        />
                        on
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="hostVideo"
                          checked={!settings.host_video}
                          onChange={() =>
                            setSettings((s) => ({ ...s, host_video: false }))
                          }
                          className="accent-[#0D6BDE]"
                        />
                        off
                      </label>
                    </div>
                    <div className="flex items-center gap-8">
                      <span className="w-24">Participant</span>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="participantVideo"
                          checked={settings.participant_video}
                          onChange={() =>
                            setSettings((s) => ({
                              ...s,
                              participant_video: true,
                            }))
                          }
                          className="accent-[#0D6BDE]"
                        />
                        on
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="participantVideo"
                          checked={!settings.participant_video}
                          onChange={() =>
                            setSettings((s) => ({
                              ...s,
                              participant_video: false,
                            }))
                          }
                          className="accent-[#0D6BDE]"
                        />
                        off
                      </label>
                    </div>
                  </div>
                </FormRow>

                {/* 17. Options (Show / Hide collapsible) */}
                <FormRow label="Options">
                  <div className="space-y-2.5 text-[14px]">
                    <button
                      type="button"
                      onClick={() => setShowOptions((v) => !v)}
                      className="text-[14px] leading-[18px] text-[#0D6BDE] hover:underline font-normal"
                    >
                      {showOptions ? "Hide" : "Show"}
                    </button>
                    {showOptions && (
                      <div className="space-y-2.5 pt-1">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={joinBeforeHost}
                            onChange={(e) => setJoinBeforeHost(e.target.checked)}
                            className="w-4 h-4 accent-[#0D6BDE]"
                          />
                          <span>Allow participants to join anytime</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={settings.mute_upon_entry}
                            onChange={() =>
                              setSettings((s) => ({
                                ...s,
                                mute_upon_entry: !s.mute_upon_entry,
                              }))
                            }
                            className="w-4 h-4 accent-[#0D6BDE]"
                          />
                          <span>Mute participants upon entry</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={autoRecord}
                            onChange={(e) => setAutoRecord(e.target.checked)}
                            className="w-4 h-4 accent-[#0D6BDE]"
                          />
                          <span>
                            Automatically record meeting on the local computer
                          </span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={geoBlock}
                            onChange={(e) => setGeoBlock(e.target.checked)}
                            className="w-4 h-4 accent-[#0D6BDE]"
                          />
                          <span>
                            Approve or block entry to users from specific
                            regions/countries
                          </span>
                        </label>
                      </div>
                    )}
                  </div>
                </FormRow>

                {/* 18. Interpretation */}
                <FormRow label="Interpretation">
                  <label className="inline-flex items-start gap-2 cursor-pointer text-[14px]">
                    <input
                      type="checkbox"
                      checked={interpretation}
                      onChange={(e) => setInterpretation(e.target.checked)}
                      className="w-4 h-4 mt-0.5 accent-[#0D6BDE]"
                    />
                    <span>
                      Select sign language interpretation video channels below.
                      You can assign interpreters at any time.
                    </span>
                  </label>
                </FormRow>

                {error && (
                  <div className="sm:ml-[170px] max-w-[490px] flex items-start gap-2 p-3 rounded-[12px] bg-[#FFF2F5] border border-[#F6AAB8] text-[#B91C1C] text-[13px]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Sticky Bottom Save / Cancel Action Bar */}
                <div className="pt-4 flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-[32px] min-w-[60px] px-[14px] rounded-[12px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[14px] font-medium disabled:opacity-60 transition-colors"
                  >
                    {submitting ? "Saving..." : "Save"}
                  </button>
                  <Link
                    href="/workspace"
                    className="h-[32px] min-w-[73px] px-[14px] rounded-[12px] bg-[#F1F4F6] hover:bg-[#E4E9EF] text-[#0D6BDE] text-[14px] font-normal inline-flex items-center justify-center transition-colors"
                  >
                    Cancel
                  </Link>
                </div>
              </div>
            </form>
          )}
        </main>
      </div>

      {/* Dark Slate-Navy Zoom Portal Footer (#39394D) matching live Zoom */}
      <footer className="bg-[#39394D] text-[#E4E6EE] px-6 sm:px-14 pt-12 pb-8 text-[12px]">
        <div className="max-w-[1320px] mx-auto grid grid-cols-2 md:grid-cols-5 gap-8">
          {FOOTER_COLUMNS.map((col) => (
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
              <h3 className="text-[13px] font-semibold text-white mb-2">
                Language
              </h3>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[4px] border border-white/25 text-white text-[12px]">
                English ▾
              </div>
            </div>
            <div>
              <h3 className="text-[13px] font-semibold text-white mb-2">
                Currency
              </h3>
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

      {/* Floating Support Chat Bubble */}
      <button
        type="button"
        aria-label="Open Zoom support chat"
        onClick={() => router.push("/workspace")}
        className="fixed bottom-6 right-6 z-30 w-[52px] h-[52px] rounded-full bg-[#3A8BFF] hover:bg-[#0B5CFF] text-white shadow-[0_8px_24px_rgba(11,92,255,0.35)] flex items-center justify-center transition-colors"
      >
        <MessageCircle className="w-6 h-6 fill-white text-[#3A8BFF]" />
      </button>
    </div>
  );
}

function FormRow({
  label,
  required = false,
  children,
}: {
  label: React.ReactNode;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="grid sm:grid-cols-[170px_1fr] gap-2 sm:gap-0 items-start">
      <div className="text-[14px] leading-[20px] text-[#232333] sm:pt-1.5 sm:pr-4">
        {required && <span className="text-[#D63333] mr-1">*</span>}
        {label}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
