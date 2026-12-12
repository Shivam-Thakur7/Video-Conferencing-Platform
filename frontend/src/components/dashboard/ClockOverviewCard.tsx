"use client";

import React, { useEffect, useState } from "react";
import { CalendarClock, Copy, Play, Radio } from "lucide-react";
import type { Meeting } from "@/types/zoom";

interface ClockOverviewCardProps {
  nextMeeting: Meeting | null;
  liveMeeting: Meeting | null;
  onStartMeeting: (meeting: Meeting) => void;
  onCopyInvite: (meeting: Meeting) => void;
}

export function ClockOverviewCard({
  nextMeeting,
  liveMeeting,
  onStartMeeting,
  onCopyInvite,
}: ClockOverviewCardProps) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeStr = now
    ? now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "--:--";
  const dateStr = now
    ? now.toLocaleDateString([], {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "";

  const featured = liveMeeting || nextMeeting;

  return (
    <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5 text-white shadow-[0_20px_50px_rgba(0,5,61,0.28)]">
      <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-white/15">
        <div>
          <div className="text-[36px] sm:text-[42px] font-semibold tracking-tight leading-none tabular-nums">
            {timeStr}
          </div>
          <div className="mt-1.5 text-[13px] text-white/75">{dateStr}</div>
        </div>
        {liveMeeting && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-semibold">
            <Radio className="w-3 h-3 animate-pulse" />
            Live Now
          </span>
        )}
      </div>

      {featured ? (
        <div className="pt-4">
          <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider font-semibold text-[#A5C5FF]">
            <CalendarClock className="w-3.5 h-3.5" />
            {liveMeeting ? "Active Meeting Room" : "Up Next"}
          </div>
          <h3 className="mt-1 text-[16px] font-semibold text-white truncate">
            {featured.topic}
          </h3>
          <p className="mt-0.5 text-[12px] text-white/75">
            {new Date(featured.start_time).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}{" "}
            • {featured.duration_minutes} min • ID: {featured.formatted_meeting_number}
          </p>

          <div className="mt-3.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onStartMeeting(featured)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-[#0B5CFF] hover:bg-[#0047D6] text-white text-[13px] font-semibold transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              {liveMeeting ? "Rejoin Room" : "Start"}
            </button>
            <button
              type="button"
              onClick={() => onCopyInvite(featured)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] bg-white/10 hover:bg-white/20 text-white text-[13px] font-medium transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy Invite
            </button>
          </div>
        </div>
      ) : (
        <div className="pt-4 text-[13px] text-white/70">
          No upcoming meetings scheduled. Click <strong>Schedule</strong> or{" "}
          <strong>New Meeting</strong> to get started.
        </div>
      )}
    </div>
  );
}
