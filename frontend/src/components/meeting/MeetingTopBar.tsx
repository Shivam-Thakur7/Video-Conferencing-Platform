"use client";

import React, { useEffect, useState } from "react";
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
  const [infoOpen, setInfoOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [elapsed, setElapsed] = useState("00:00");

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

  return (
    <div className="h-10 px-3 sm:px-4 bg-[#141517] flex items-center justify-between text-white shrink-0 z-30">
      {/* Left: Clock/Info Trigger + Meeting Title (matches Image 3) */}
      <div className="relative flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={() => setInfoOpen((v) => !v)}
          className="inline-flex items-center gap-2 px-2 py-1 rounded-md hover:bg-white/10 text-[12px] transition-colors min-w-0"
          title="Click for Meeting ID & Invite Link"
        >
          <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span className="font-medium truncate">{meeting.topic}</span>
          <span className="hidden sm:inline text-[11px] text-zinc-400 tabular-nums">
            ({elapsed})
          </span>
        </button>

        {infoOpen && (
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
      <div className="flex items-center gap-2 text-zinc-300">
        <button
          type="button"
          onClick={() => setInfoOpen((v) => !v)}
          title="Meeting is encrypted"
          className="p-1.5 rounded-md hover:bg-white/10"
        >
          <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
        </button>
        <span className="hidden sm:inline-flex p-1.5 rounded-md hover:bg-white/10" title="My Notes">
          <PenLine className="w-3.5 h-3.5" />
        </span>
        <span className="hidden sm:inline-flex p-1.5 rounded-md hover:bg-white/10" title="AI Companion">
          <Sparkles className="w-3.5 h-3.5" />
        </span>
        <span className="hidden md:inline-flex p-1.5 rounded-md hover:bg-white/10" title="Calendar">
          <Calendar className="w-3.5 h-3.5" />
        </span>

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
