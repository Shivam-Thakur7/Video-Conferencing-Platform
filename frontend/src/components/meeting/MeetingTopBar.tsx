"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Calendar,
  Check,
  Clock,
  Copy,
  LayoutGrid,
  PenLine,
  ShieldCheck,
  Sparkles,
  Square,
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
      className="h-10 px-3 sm:px-4 bg-[#141517] flex items-center justify-between text-white shrink-0 z-30"
    >
      {/* Left: Clock/Info Trigger + Meeting Title (matches Image 3) */}
      <div className="relative flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={() => togglePopover("info")}
          className="inline-flex items-center gap-2 px-2 py-1 rounded-md hover:bg-white/10 text-[12px] transition-colors min-w-0"
          title="Click for Meeting ID & Invite Link"
        >
          <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span className="font-medium truncate">{meeting.topic}</span>
          <span className="hidden sm:inline text-[11px] text-zinc-400 tabular-nums">
            ({elapsed})
          </span>
        </button>

        {activePopover === "info" && (
          <div className="absolute left-0 top-9 w-80 rounded-xl bg-[#242528] border border-white/15 shadow-2xl p-4 z-50 animate-dropdown-fade">
            <div className="text-[14px] font-bold text-white mb-3">{meeting.topic}</div>
            <div className="space-y-2 text-[12px]">
              <div className="flex justify-between">
                <span className="text-zinc-400">Meeting ID</span>
                <span className="font-mono text-white">{meeting.formatted_meeting_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Host</span>
                <span className="text-white">{meeting.host_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Passcode</span>
                <span className="font-mono text-white">{meeting.passcode}</span>
              </div>
              <div className="pt-2">
                <div className="text-zinc-400 mb-1">Invite Link</div>
                <div className="flex items-center gap-1.5">
                  <input
                    readOnly
                    value={buildInviteUrl(meeting)}
                    className="flex-1 bg-[#141517] border border-white/10 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-zinc-200"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onCopyInvite();
                      setCopiedId(true);
                      setTimeout(() => setCopiedId(false), 1800);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#0D6BDE] text-white text-[11px] font-semibold"
                  >
                    {copiedId ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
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

        <div className="inline-flex items-center bg-[#242528] rounded-md p-0.5 border border-white/10 ml-1">
          <button
            type="button"
            onClick={() => onToggleView("gallery")}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
              viewMode === "gallery" ? "bg-[#0D6BDE] text-white" : "text-zinc-300 hover:text-white"
            }`}
          >
            <LayoutGrid className="w-3 h-3" />
            <span className="hidden sm:inline">Gallery</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleView("speaker")}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
              viewMode === "speaker" ? "bg-[#0D6BDE] text-white" : "text-zinc-300 hover:text-white"
            }`}
          >
            <Square className="w-3 h-3" />
            <span className="hidden sm:inline">Speaker</span>
          </button>
        </div>
      </div>
    </div>
  );
}
