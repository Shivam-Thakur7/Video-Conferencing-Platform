"use client";

import React from "react";
import {
  Calendar,
  Clock,
  Copy,
  Play,
  RotateCcw,
  Trash2,
  Users,
  Lock,
  Radio,
} from "lucide-react";
import type { Meeting } from "@/types/zoom";

interface MeetingCardProps {
  meeting: Meeting;
  variant: "upcoming" | "recent" | "live";
  onStart: (meeting: Meeting) => void;
  onCopyInvite: (meeting: Meeting) => void;
  onDelete?: (meeting: Meeting) => void;
  onViewInvite?: (meeting: Meeting) => void;
}

export function MeetingCard({
  meeting,
  variant,
  onStart,
  onCopyInvite,
  onDelete,
  onViewInvite,
}: MeetingCardProps) {
  const startDate = new Date(meeting.start_time);
  const dateLabel = startDate.toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const timeLabel = startDate.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="group bg-white rounded-2xl border border-[#E2E6EC] p-4 sm:p-5 hover:border-[#B6CEFF] hover:shadow-[0_10px_28px_rgba(11,92,255,0.08)] transition-all duration-150">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {variant === "live" ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold">
                <Radio className="w-3 h-3 animate-pulse" />
                Live
              </span>
            ) : variant === "upcoming" ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E6F0FF] text-[#0B5CFF] text-[11px] font-semibold">
                <Calendar className="w-3 h-3" />
                {dateLabel} • {timeLabel}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F1F4F6] text-[#5E6670] text-[11px] font-medium">
                <Clock className="w-3 h-3" />
                Ended • {dateLabel}
              </span>
            )}

            {meeting.meeting_type === 3 && (
              <span className="px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 text-[11px] font-medium">
                Recurring
              </span>
            )}
            {meeting.settings.waiting_room && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[11px] font-medium">
                <Lock className="w-2.5 h-2.5" />
                Waiting Room
              </span>
            )}
          </div>

          <h3 className="mt-2 text-[16px] font-semibold text-[#222325] tracking-[-0.01em] truncate">
            {meeting.topic}
          </h3>
          {meeting.agenda && (
            <p className="mt-1 text-[13px] text-[#5E6670] line-clamp-2">
              {meeting.agenda}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-[#5E6670]">
            <span className="font-mono font-medium text-[#00053D]">
              ID: {meeting.formatted_meeting_number}
            </span>
            <span>Passcode: {meeting.passcode}</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {meeting.duration_minutes} min
            </span>
            {meeting.participant_count > 0 && (
              <span className="inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                {variant === "live"
                  ? `${meeting.active_participant_count} active`
                  : `${meeting.participant_count} participants`}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          {variant !== "recent" ? (
            <>
              <button
                type="button"
                onClick={() => onCopyInvite(meeting)}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[10px] border border-[#D4DAE3] bg-white hover:bg-[#F4F6FA] text-[#222325] text-[13px] font-medium transition-colors"
                title="Copy full Zoom invitation"
              >
                <Copy className="w-3.5 h-3.5 text-[#5E6670]" />
                <span>Copy Invitation</span>
              </button>
              {onViewInvite && (
                <button
                  type="button"
                  onClick={() => onViewInvite(meeting)}
                  className="h-9 px-3 rounded-[10px] bg-[#F1F4F6] hover:bg-[#E6EBF0] text-[#00053D] text-[13px] font-medium transition-colors"
                >
                  Details
                </button>
              )}
              <button
                type="button"
                onClick={() => onStart(meeting)}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[10px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[13px] font-semibold transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{variant === "live" ? "Join" : "Start"}</span>
              </button>
            </>
          ) : (
            <>
              {onViewInvite && (
                <button
                  type="button"
                  onClick={() => onViewInvite(meeting)}
                  className="h-9 px-3 rounded-[10px] border border-[#D4DAE3] bg-white hover:bg-[#F4F6FA] text-[#222325] text-[13px] font-medium transition-colors"
                >
                  Summary
                </button>
              )}
              <button
                type="button"
                onClick={() => onStart(meeting)}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[10px] bg-[#E6F0FF] hover:bg-[#D4E5FF] text-[#00053D] text-[13px] font-semibold transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restart</span>
              </button>
            </>
          )}

          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(meeting)}
              aria-label={`Delete ${meeting.topic}`}
              className="inline-flex items-center justify-center w-9 h-9 rounded-[10px] text-[#5E6670] hover:text-[#E02828] hover:bg-red-50 transition-colors"
              title="Delete meeting"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
