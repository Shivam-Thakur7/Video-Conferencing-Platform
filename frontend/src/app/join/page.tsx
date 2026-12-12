"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Globe,
  MessageCircle,
  X,
} from "lucide-react";
import { ScheduleModal } from "@/components/dashboard/ScheduleModal";
import { InvitePreviewModal } from "@/components/dashboard/SettingsAndInviteModals";
import { Modal } from "@/components/ui/Modal";
import { ZoomLogo } from "@/components/ui/ZoomLogo";
import { api, extractMeetingNumber } from "@/lib/api";
import type { Meeting, User } from "@/types/zoom";

const LANGUAGES = ["English", "Español", "Français", "Deutsch", "日本語", "हिन्दी"];

export default function StandaloneJoinPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [meetingInput, setMeetingInput] = useState("");
  const [alwaysBrowser, setAlwaysBrowser] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matched, setMatched] = useState<Meeting | null>(null);
  const [validating, setValidating] = useState(false);

  // Header & floating menus
  const [openMenu, setOpenMenu] = useState<
    "host" | "webapp" | "profile" | "lang" | null
  >(null);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [previewMeeting, setPreviewMeeting] = useState<Meeting | null>(null);
  const [h323Open, setH323Open] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [language, setLanguage] = useState("English");

  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    api
      .getDashboard()
      .then((d) => setUser(d.user))
      .catch(() => {});
    try {
      const saved = window.localStorage.getItem("zoom_always_join_browser");
      if (saved === "true") setAlwaysBrowser(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (
        openMenu &&
        openMenu !== "lang" &&
        headerRef.current &&
        !headerRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setChatOpen(false);
      }
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [openMenu]);

  const handleToggleAlwaysBrowser = (checked: boolean) => {
    setAlwaysBrowser(checked);
    try {
      window.localStorage.setItem("zoom_always_join_browser", String(checked));
    } catch {
      // ignore storage errors
    }
  };

  const handleMeetingChange = async (val: string) => {
    setMeetingInput(val);
    setError(null);
    const digits = extractMeetingNumber(val);
    if (digits.length >= 9) {
      try {
        const res = await api.validateMeeting(val);
        setMatched(res.valid && res.meeting ? res.meeting : null);
      } catch {
        setMatched(null);
      }
    } else {
      setMatched(null);
    }
  };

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
    if (!meetingInput.trim()) {
      setError("Please enter a valid Meeting ID or Personal Link Name.");
      return;
    }

    setValidating(true);
    try {
      const res = await api.validateMeeting(meetingInput);
      if (!res.valid || !res.meeting) {
        setError(res.reason || "Invalid meeting ID. Please check and try again.");
        return;
      }
      const displayName = user?.display_name || "Shivam Tiwari";
      const qs = new URLSearchParams({ name: displayName });
      if (alwaysBrowser) qs.set("from", "browser");
      router.push(`/meeting/${res.meeting.meeting_number}?${qs.toString()}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to join meeting.");
    } finally {
      setValidating(false);
    }
  };

  const ready = meetingInput.trim().length > 0;
  const userInitial = (user?.display_name || "S").charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-white flex flex-col justify-between text-[#232333]">
      {/* Signed-in zoom.us/join header matching screenshot */}
      <header
        ref={headerRef}
        className="h-[64px] px-5 sm:px-8 border-b border-[#ECEEF2] bg-white flex items-center justify-between shrink-0"
      >
        <Link href="/" aria-label="Zoom Home" className="shrink-0">
          <ZoomLogo tone="blue" />
        </Link>

        <nav className="flex items-center gap-4 sm:gap-6 text-[14px] font-semibold text-[#232333]">
          <Link
            href="/#cta"
            className="hidden sm:inline-block hover:text-[#0B5CFF] transition-colors"
          >
            Support
          </Link>

          <button
            type="button"
            onClick={() => setScheduleOpen(true)}
            className="hidden sm:inline-block hover:text-[#0B5CFF] transition-colors"
          >
            Schedule
          </button>

          <Link
            href="/join"
            className="hover:text-[#0B5CFF] transition-colors"
          >
            Join
          </Link>

          {/* Host dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === "host" ? null : "host"))}
              className="inline-flex items-center gap-1 hover:text-[#0B5CFF] transition-colors"
            >
              <span>Host</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  openMenu === "host" ? "rotate-180" : ""
                }`}
              />
            </button>
            {openMenu === "host" && (
              <div className="absolute right-0 top-[calc(100%+12px)] w-[180px] rounded-[10px] bg-white border border-[#E5E8EE] shadow-[0_12px_32px_rgba(0,5,61,0.12)] py-1.5 z-40 text-[13px] font-medium">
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

          {/* Web App dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((m) => (m === "webapp" ? null : "webapp"))
              }
              className="inline-flex items-center gap-1 hover:text-[#0B5CFF] transition-colors whitespace-nowrap"
            >
              <span>Web App</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  openMenu === "webapp" ? "rotate-180" : ""
                }`}
              />
            </button>
            {openMenu === "webapp" && (
              <div className="absolute right-0 top-[calc(100%+12px)] w-[190px] rounded-[10px] bg-white border border-[#E5E8EE] shadow-[0_12px_32px_rgba(0,5,61,0.12)] py-1.5 z-40 text-[13px] font-medium">
                <Link
                  href="/workspace"
                  className="block px-4 py-2 hover:bg-[#F3F8FF] hover:text-[#0B5CFF]"
                >
                  Open Workplace
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    setScheduleOpen(true);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-[#F3F8FF] hover:text-[#0B5CFF]"
                >
                  Schedule a Meeting
                </button>
                {user?.pmi && (
                  <button
                    type="button"
                    onClick={() =>
                      router.push(
                        `/meeting/${user.pmi}?host=true&name=${encodeURIComponent(
                          user.display_name
                        )}`
                      )
                    }
                    className="w-full text-left px-4 py-2 hover:bg-[#F3F8FF] hover:text-[#0B5CFF]"
                  >
                    Personal Meeting Room
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Green rounded-square initial avatar (matches screenshot) */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((m) => (m === "profile" ? null : "profile"))
              }
              aria-label="Account menu"
              className="w-[30px] h-[30px] rounded-[6px] bg-[#007B83] hover:bg-[#006970] text-white text-[14px] font-semibold flex items-center justify-center transition-colors"
            >
              {userInitial}
            </button>
            {openMenu === "profile" && (
              <div className="absolute right-0 top-[calc(100%+12px)] w-[228px] rounded-[12px] bg-white border border-[#E5E8EE] shadow-[0_12px_32px_rgba(0,5,61,0.14)] p-3 z-40">
                <div className="pb-2.5 mb-2 border-b border-[#ECEEF2]">
                  <div className="text-[14px] font-semibold text-[#222325] truncate">
                    {user?.display_name || "Shivam Tiwari"}
                  </div>
                  <div className="text-[12px] text-[#6E7680] truncate">
                    {user?.email || "shivam.tiwari@zoomclone.local"}
                  </div>
                </div>
                <Link
                  href="/workspace"
                  className="block px-2.5 py-2 rounded-lg text-[13px] font-medium hover:bg-[#F3F8FF] hover:text-[#0B5CFF]"
                >
                  Open Workplace Dashboard
                </Link>
              </div>
            )}
          </div>
        </nav>
      </header>

      {/* Centered 360px Join Form matching screenshot */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-[360px]">
          <h1 className="text-[24px] font-bold text-[#222325] text-center mb-8 tracking-[-0.3px]">
            Join Meeting
          </h1>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label
                htmlFor="standalone-meeting-id"
                className="block text-[13px] font-medium text-[#232333] mb-2"
              >
                Meeting ID or Personal Link Name
              </label>
              <input
                id="standalone-meeting-id"
                type="text"
                value={meetingInput}
                onChange={(e) => handleMeetingChange(e.target.value)}
                placeholder="Enter Meeting ID or Personal Link Name"
                className="w-full h-[40px] px-3.5 rounded-[10px] border border-[#0B5CFF]/70 text-[14px] text-[#232333] placeholder:text-[#8E95A0] focus:outline-none focus:border-[#0B5CFF] focus:ring-[3px] focus:ring-[#0B5CFF]/20 transition-shadow"
                autoFocus
              />
              {matched && (
                <div className="mt-2 flex items-center gap-2 px-3 py-2 rounded-lg bg-[#E6F0FF] text-[#00053D] text-[12px]">
                  <CheckCircle2 className="w-4 h-4 text-[#0B5CFF] shrink-0" />
                  <span className="truncate">
                    Verified: <strong>{matched.topic}</strong>
                  </span>
                </div>
              )}
            </div>

            <label className="flex items-center gap-2 text-[12.5px] text-[#232333] cursor-pointer select-none pt-0.5">
              <input
                type="checkbox"
                checked={alwaysBrowser}
                onChange={(e) => handleToggleAlwaysBrowser(e.target.checked)}
                className="w-3.5 h-3.5 rounded-[3px] border-[#C1C6CE] accent-[#0B5CFF]"
              />
              <span>Always join from browser</span>
            </label>

            {error && (
              <div className="flex items-start gap-2 p-2.5 rounded-lg bg-red-50 border border-red-200 text-[#B91C1C] text-[12.5px]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={!ready || validating}
              className={`w-full h-[40px] rounded-[10px] text-[15px] font-medium transition-colors mt-1 ${
                ready
                  ? "bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white"
                  : "bg-[#F2F2F7] text-[#9A9CA5] cursor-not-allowed"
              }`}
            >
              {validating ? "Joining..." : "Join"}
            </button>
          </form>

          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => setH323Open(true)}
              className="text-[12.5px] text-[#0B5CFF] hover:underline font-medium"
            >
              Join a meeting from an H.323/SIP room system
            </button>
          </div>
        </div>
      </main>

      {/* Bottom centered footer matching screenshot */}
      <footer className="py-6 px-4 text-center text-[12px] text-[#6E7680] flex flex-wrap items-center justify-center gap-x-5 gap-y-2 relative">
        <span>
          © 2026 Zoom Communications, Inc. All rights reserved.{" "}
          <Link href="/#cta" className="text-[#4E5560] hover:text-[#0B5CFF] hover:underline">
            Privacy &amp; Legal Policies
          </Link>
        </span>

        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === "lang" ? null : "lang"))}
            className="inline-flex items-center gap-1 text-[#0B5CFF] font-medium hover:underline"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{language}</span>
            <ChevronDown className="w-3 h-3" />
          </button>
          {openMenu === "lang" && (
            <div className="absolute bottom-[calc(100%+8px)] right-0 w-[136px] rounded-[10px] bg-white border border-[#E5E8EE] shadow-[0_10px_28px_rgba(0,5,61,0.14)] py-1 z-40 text-left">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => {
                    setLanguage(lang);
                    setOpenMenu(null);
                  }}
                  className={`w-full text-left px-3 py-1.5 text-[12.5px] hover:bg-[#F3F8FF] ${
                    language === lang
                      ? "text-[#0B5CFF] font-semibold"
                      : "text-[#232333]"
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          )}
        </div>
      </footer>

      {/* Floating Support Chat bubble (bottom-right, matches screenshot) */}
      <div className="fixed bottom-5 right-5 z-30 flex flex-col items-end gap-2.5">
        {chatOpen && (
          <div className="w-[270px] rounded-2xl bg-white border border-[#E5E8EE] shadow-[0_16px_40px_rgba(0,5,61,0.16)] overflow-hidden">
            <div className="px-4 py-3 bg-[#0B5CFF] text-white flex items-center justify-between">
              <span className="text-[13px] font-semibold">Zoom Support</span>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Close support chat"
                className="p-0.5 rounded hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-2.5 text-[12.5px] text-[#3F4650]">
              <p>
                Need a valid Meeting ID to test? Try starting an instant meeting
                or viewing upcoming meetings in Workplace.
              </p>
              <Link
                href="/workspace"
                className="inline-flex items-center justify-center w-full h-8 rounded-lg bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white font-semibold"
              >
                Open Workplace
              </Link>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => setChatOpen((v) => !v)}
          aria-label="Open Zoom support chat"
          className="w-[52px] h-[52px] rounded-full bg-[#3A8BFF] hover:bg-[#0B5CFF] text-white shadow-[0_8px_24px_rgba(11,92,255,0.35)] flex items-center justify-center transition-colors"
        >
          <MessageCircle className="w-6 h-6 fill-white/95 text-[#3A8BFF]" />
        </button>
      </div>

      {/* H.323/SIP Info Modal */}
      <Modal
        open={h323Open}
        onClose={() => setH323Open(false)}
        title="Join from an H.323/SIP room system"
        subtitle="Connect conference room hardware directly to a Zoom Meeting"
        maxWidthClass="max-w-[420px]"
      >
        <div className="space-y-3 text-[13px] text-[#454D58]">
          <p>
            Dial the Zoom Meeting Connector IP or SIP URI from your room system,
            then enter your 9–11 digit Meeting ID when prompted.
          </p>
          <div className="rounded-xl bg-[#F4F6FA] border border-[#E2E6EC] p-3 font-mono text-[12px] text-[#222325] space-y-1">
            <div>SIP: meeting_id@zoomcrc.com</div>
            <div>H.323: 162.255.37.11 (US West)</div>
          </div>
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => setH323Open(false)}
              className="h-9 px-4 rounded-[10px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>

      {/* Schedule & Invite Modals reused from Dashboard */}
      <ScheduleModal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        defaultHostName={user?.display_name || "Shivam Tiwari"}
        defaultPmiFormatted={user?.formatted_pmi || "842 519 3041"}
        onScheduled={(created) => {
          setScheduleOpen(false);
          setPreviewMeeting(created);
        }}
      />
      <InvitePreviewModal
        meeting={previewMeeting}
        onClose={() => setPreviewMeeting(null)}
        onStart={async (meeting) => {
          await api.startMeeting(meeting.meeting_number).catch(() => {});
          setPreviewMeeting(null);
          router.push(
            `/meeting/${meeting.meeting_number}?host=true&name=${encodeURIComponent(
              user?.display_name || "Shivam Tiwari"
            )}`
          );
        }}
      />
    </div>
  );
}
