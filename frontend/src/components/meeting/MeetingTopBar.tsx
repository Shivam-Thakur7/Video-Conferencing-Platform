"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Calendar,
  Check,
  Clock,
  Copy,
  PenLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { buildInviteUrl } from "@/lib/api";
import type { MeetingDetail } from "@/types/zoom";

interface MeetingTopBarProps {
  meeting: MeetingDetail;
  viewMode: "gallery" | "speaker";
  onToggleView: (mode: "gallery" | "speaker") => void;
  onCopyInvite: () => void;
}

export function MeetingTopBar({
  meeting,
  viewMode,
  onToggleView,
  onCopyInvite,
}: MeetingTopBarProps) {
  const [activePopover, setActivePopover] = useState<
    "info" | "notes" | "ai" | "calendar" | null
  >(null);
  const [noteText, setNoteText] = useState("");
  const [copiedId, setCopiedId] = useState(false);
  const [elapsed, setElapsed] = useState("00:00");
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(
        `zoom_note_${meeting.meeting_number}`
      );
      if (saved) setNoteText(saved);
    } catch {
      // ignore storage errors
    }
  }, [meeting.meeting_number]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setActivePopover(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActivePopover(null);
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    const startMs = meeting.started_at
      ? new Date(meeting.started_at).getTime()
      : Date.now();
    const tick = () => {
      const diff = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
      const hrs = Math.floor(diff / 3600);
      const mins = Math.floor((diff % 3600) / 60);
      const secs = diff % 60;
      const pad = (n: number) => String(n).padStart(2, "0");
      setElapsed(hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`);
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [meeting.started_at]);

  const togglePopover = (id: "info" | "notes" | "ai" | "calendar") => {
    setActivePopover((curr) => (curr === id ? null : id));
  };

  return (
    <div
      ref={barRef}
      className="h-10 px-3 sm:px-4 bg-black flex items-center justify-between text-white shrink-0 z-30"
    >
      {/* Left: Clock/Info Trigger + Meeting Title (matches Zoom screenshot) */}
      <div className="relative flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={() => togglePopover("info")}
          className="inline-flex items-center gap-2 px-1.5 py-1 rounded-md hover:bg-white/10 text-[12px] transition-colors min-w-0"
          title={`Meeting info (${elapsed})`}
        >
          <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span className="font-semibold truncate">{meeting.topic}</span>
        </button>

        {activePopover === "info" && (
          <div className="absolute left-0 top-9 w-[356px] max-w-[92vw] rounded-[10px] bg-[#232426] border border-white/15 shadow-2xl p-5 z-50 animate-dropdown-fade text-[12.5px]">
            <div className="text-[15px] font-semibold text-white mb-4 truncate">
              {meeting.topic}
            </div>
            <div className="grid grid-cols-[120px_1fr] gap-y-2.5 gap-x-2 items-start">
              <span className="text-zinc-400 pt-0.5">Invite Link</span>
              <div className="flex items-center gap-2 min-w-0">
                <a
                  href={buildInviteUrl(meeting)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#4E9BFF] hover:underline truncate"
                >
                  {buildInviteUrl(meeting)}
                </a>
                <button
                  type="button"
                  onClick={() => {
                    onCopyInvite();
                    setCopiedId(true);
                    setTimeout(() => setCopiedId(false), 1800);
                  }}
                  title="Copy invite link"
                  aria-label="Copy invite link"
                  className="w-6 h-6 rounded-[6px] border border-white/15 bg-white/5 hover:bg-white/15 text-zinc-200 flex items-center justify-center shrink-0 transition-colors"
                >
                  {copiedId ? (
                    <Check className="w-3.5 h-3.5 text-[#22C55E]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              <span className="text-zinc-400">Meeting ID</span>
              <span className="text-white tabular-nums">
                {meeting.formatted_meeting_number}
              </span>

              <span className="text-zinc-400">Host</span>
              <span className="text-white">{meeting.host_name} (You)</span>

              <span className="text-zinc-400">Passcode</span>
              <span className="text-white">{meeting.passcode}</span>

              <span className="text-zinc-400 leading-snug">
                Numeric Password
                <br />
                Telephone/Room Systems
              </span>
              <span className="text-white tabular-nums">
                {/^\d+$/.test(meeting.passcode)
                  ? meeting.passcode
                  : meeting.meeting_number.slice(-6)}
              </span>

              <span className="text-zinc-400">Participant ID</span>
              <span className="text-white tabular-nums">
                {meeting.meeting_number.slice(0, 6)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Right: Green Shield, My Notes, AI Sparkle, Calendar, View Switcher (matches Image 3) */}
      <div className="relative flex items-center gap-1.5 text-zinc-300">
        <button
          type="button"
          onClick={() => togglePopover("info")}
          title="Meeting is encrypted"
          aria-label="Meeting security info"
          className={`p-1.5 rounded-md transition-colors ${
            activePopover === "info" ? "bg-white/15" : "hover:bg-white/10"
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
        </button>

        <div className="relative hidden sm:inline-flex">
          <button
            type="button"
            onClick={() => togglePopover("notes")}
            title="My Notes"
            aria-label="My Notes"
            className={`p-1.5 rounded-md transition-colors ${
              activePopover === "notes"
                ? "bg-white/15 text-white"
                : "hover:bg-white/10"
            }`}
          >
            <PenLine className="w-3.5 h-3.5" />
          </button>
          {activePopover === "notes" && (
            <div className="absolute right-0 top-9 w-72 rounded-xl bg-[#242528] border border-white/15 shadow-2xl p-3.5 z-50 animate-dropdown-fade">
              <div className="text-[13px] font-semibold text-white mb-2">
                My Notes
              </div>
              <textarea
                rows={4}
                value={noteText}
                onChange={(e) => {
                  const val = e.target.value;
                  setNoteText(val);
                  try {
                    window.localStorage.setItem(
                      `zoom_note_${meeting.meeting_number}`,
                      val
                    );
                  } catch {
                    // ignore storage errors
                  }
                }}
                placeholder="Write meeting notes here (saved locally)..."
                className="w-full rounded-lg bg-[#141517] border border-white/10 p-2.5 text-[12px] text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#0D6BDE] resize-none"
              />
            </div>
          )}
        </div>

        <div className="relative hidden sm:inline-flex">
          <button
            type="button"
            onClick={() => togglePopover("ai")}
            title="Zoom AI Companion"
            aria-label="Zoom AI Companion"
            className={`p-1.5 rounded-md transition-colors ${
              activePopover === "ai"
                ? "bg-white/15 text-white"
                : "hover:bg-white/10"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
          </button>
          {activePopover === "ai" && (
            <div className="absolute right-0 top-9 w-72 rounded-xl bg-[#242528] border border-white/15 shadow-2xl p-3.5 z-50 animate-dropdown-fade space-y-2.5">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-white">
                <Sparkles className="w-4 h-4 text-[#4E9BFF]" />
                <span>Zoom AI Companion</span>
              </div>
              <p className="text-[12px] text-zinc-300 leading-relaxed">
                Ask AI to summarize key decisions or capture action items during{" "}
                <strong>{meeting.topic}</strong>.
              </p>
              <button
                type="button"
                onClick={() => setActivePopover(null)}
                className="w-full h-8 rounded-lg bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[12px] font-semibold"
              >
                Got it
              </button>
            </div>
          )}
        </div>

        <div className="relative hidden md:inline-flex">
          <button
            type="button"
            onClick={() => togglePopover("calendar")}
            title="Meeting Schedule"
            aria-label="Meeting Schedule"
            className={`p-1.5 rounded-md transition-colors ${
              activePopover === "calendar"
                ? "bg-white/15 text-white"
                : "hover:bg-white/10"
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
          </button>
          {activePopover === "calendar" && (
            <div className="absolute right-0 top-9 w-64 rounded-xl bg-[#242528] border border-white/15 shadow-2xl p-3.5 z-50 animate-dropdown-fade text-[12px] space-y-2">
              <div className="font-semibold text-white">{meeting.topic}</div>
              <div className="text-zinc-400">
                Duration: <span className="text-zinc-200">{meeting.duration_minutes} min</span>
              </div>
              <div className="text-zinc-400">
                Host: <span className="text-zinc-200">{meeting.host_name}</span>
              </div>
              <div className="text-zinc-400">
                ID: <span className="font-mono text-zinc-200">{meeting.formatted_meeting_number}</span>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleView(viewMode === "gallery" ? "speaker" : "gallery")}
          title={`Switch to ${viewMode === "gallery" ? "Speaker" : "Gallery"} view`}
          aria-label="Toggle meeting view"
          className="ml-1 w-[22px] h-[22px] rounded-full bg-white text-black text-[8px] font-black tracking-tighter flex items-center justify-center hover:bg-zinc-200 transition-colors"
        >
          zm
        </button>
      </div>
    </div>
  );
}
