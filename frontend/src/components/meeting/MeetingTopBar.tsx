"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, Info, LayoutGrid, Maximize2, ShieldCheck, Square } from "lucide-react";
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

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <header className="h-13 px-3 sm:px-5 bg-[#141517] border-b border-white/10 flex items-center justify-between text-white shrink-0 z-30">
      {/* Left: Shield + Meeting Info Popover */}
      <div className="relative flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={() => setInfoOpen((v) => !v)}
          className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#222328] hover:bg-[#2C2D34] border border-white/10 text-[12px] transition-colors"
          title="Meeting information"
        >
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <Info className="w-3.5 h-3.5 text-zinc-400" />
        </button>

        <div className="min-w-0">
          <h1 className="text-[13px] sm:text-[14px] font-semibold truncate">
            {meeting.topic}
          </h1>
          <div className="text-[11px] text-zinc-400 flex items-center gap-2">
            <span className="font-mono">{meeting.formatted_meeting_number}</span>
            <span>•</span>
            <span className="tabular-nums text-emerald-400">{elapsed}</span>
          </div>
        </div>

        {infoOpen && (
          <div className="absolute left-0 top-12 w-80 rounded-2xl bg-[#1E1F24] border border-white/15 shadow-2xl p-4 z-50 animate-dropdown-fade">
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
                    className="px-2.5 py-1.5 rounded-lg bg-[#0B5CFF] text-white text-[11px] font-semibold"
                  >
                    {copiedId ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right: View Switcher + Fullscreen */}
      <div className="flex items-center gap-2">
        <div className="inline-flex items-center bg-[#222328] rounded-lg p-0.5 border border-white/10">
          <button
            type="button"
            onClick={() => onToggleView("gallery")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium transition-colors ${
              viewMode === "gallery" ? "bg-[#0B5CFF] text-white" : "text-zinc-300 hover:text-white"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Gallery</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleView("speaker")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium transition-colors ${
              viewMode === "speaker" ? "bg-[#0B5CFF] text-white" : "text-zinc-300 hover:text-white"
            }`}
          >
            <Square className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Speaker</span>
          </button>
        </div>

        <button
          type="button"
          onClick={toggleFullscreen}
          className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#222328] hover:bg-[#2C2D34] border border-white/10 text-zinc-300 hover:text-white"
          title="Toggle fullscreen"
          aria-label="Fullscreen"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
}
