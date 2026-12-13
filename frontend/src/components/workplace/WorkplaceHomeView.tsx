"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Disc,
  ExternalLink,
  FileText,
  MoreHorizontal,
  PenLine,
  PlusSquare,
  Sparkles,
  Umbrella,
  Video,
  X,
} from "lucide-react";
import { MeetingCard } from "@/components/dashboard/MeetingCard";
import type { WorkplaceSubViewId } from "@/components/workplace/WorkplaceShell";
import type { Meeting, User } from "@/types/zoom";

interface WorkplaceHomeViewProps {
  user: User | null;
  now: Date | null;
  liveMeetings: Meeting[];
  upcomingMeetings: Meeting[];
  recentMeetings: Meeting[];
  creatingAction: string | null;
  onStartInstant: (usePmi: boolean) => void;
  onOpenJoin: () => void;
  onOpenSchedule: () => void;
  onOpenSubView: (view: WorkplaceSubViewId) => void;
  onOpenMeetingsTab: () => void;
  onStartOrJoin: (meeting: Meeting) => void;
  onCopyInvite: (meeting: Meeting) => void;
  onShowInvite: (meeting: Meeting) => void;
  onDeleteMeeting: (meeting: Meeting) => void;
}

export function WorkplaceHomeView({
  user,
  now,
  liveMeetings,
  upcomingMeetings,
  recentMeetings,
  creatingAction,
  onStartInstant,
  onOpenJoin,
  onOpenSchedule,
  onOpenSubView,
  onOpenMeetingsTab,
  onStartOrJoin,
  onCopyInvite,
  onShowInvite,
  onDeleteMeeting,
}: WorkplaceHomeViewProps) {
  const [newMenuOpen, setNewMenuOpen] = useState(false);
  const [usePmi, setUsePmi] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiReply, setAiReply] = useState<string | null>(null);
  const [dayOffset, setDayOffset] = useState(0);

  const selectedDate = useMemo(() => {
    const base = now ? new Date(now) : new Date();
    base.setDate(base.getDate() + dayOffset);
    return base;
  }, [now, dayOffset]);

  const formattedClock = now
    ? now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : "2:30 PM";

  const formattedFullDate = now
    ? now.toLocaleDateString([], {
        weekday: "long",
        month: "long",
        day: "numeric",
      })
    : "Sunday, December 13";

  const selectedDayLabel =
    dayOffset === 0
      ? `Today, ${selectedDate.toLocaleDateString([], {
          month: "short",
          day: "numeric",
        })}`
      : selectedDate.toLocaleDateString([], {
          weekday: "short",
          month: "short",
          day: "numeric",
        });

  const dayMeetings = useMemo(() => {
    const targetY = selectedDate.getFullYear();
    const targetM = selectedDate.getMonth();
    const targetD = selectedDate.getDate();
    return [...liveMeetings, ...upcomingMeetings].filter((m) => {
      const d = new Date(m.start_time);
      return (
        d.getFullYear() === targetY &&
        d.getMonth() === targetM &&
        d.getDate() === targetD
      );
    });
  }, [liveMeetings, upcomingMeetings, selectedDate]);

  const handleAskAi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    setAiReply(
      `Zoom AI Companion: You currently have ${upcomingMeetings.length} upcoming meeting(s) and ${recentMeetings.length} recent meeting record(s). Open Meetings or Summaries anytime to inspect details.`
    );
    setAiPrompt("");
  };

  return (
    <div className="relative h-full overflow-y-auto px-4 sm:px-8 pt-6 pb-14">
      {/* Top-right AI Sparkle circular trigger (matches steps/117) */}
      <button
        type="button"
        onClick={() => setAiOpen((v) => !v)}
        aria-label="Open AI chat"
        title="Zoom AI Companion"
        className="absolute top-4 right-5 w-8 h-8 rounded-full bg-[#F1F4F6] hover:bg-[#E5E9EF] text-[#222325] flex items-center justify-center transition-colors z-20"
      >
        <Sparkles className="w-4 h-4" />
      </button>

      {aiOpen && (
        <div className="absolute top-14 right-5 w-80 rounded-2xl bg-white border border-[#DFE3E8] shadow-[0_16px_40px_rgba(0,5,61,0.14)] p-4 z-30 animate-dropdown-fade">
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#222325]">
              <Sparkles className="w-4 h-4 text-[#0E71EB]" />
              Zoom AI Companion
            </span>
            <button
              type="button"
              onClick={() => setAiOpen(false)}
              className="p-1 rounded hover:bg-[#F1F4F6] text-[#5E6670]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[12.5px] text-[#5E6670] mb-3">
            Ask AI Companion about upcoming meetings, summaries, or quick actions.
          </p>
          {aiReply && (
            <div className="mb-3 p-2.5 rounded-xl bg-[#F4F8FF] border border-[#D3E3FD] text-[12px] text-[#222325]">
              {aiReply}
            </div>
          )}
          <form onSubmit={handleAskAi} className="flex gap-1.5">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Ask AI anything..."
              className="flex-1 h-8 px-2.5 rounded-lg border border-[#C1C6CE] text-[12.5px] focus:outline-none focus:border-[#0D6BDE]"
            />
            <button
              type="submit"
              className="h-8 px-3 rounded-lg bg-[#0D6BDE] text-white text-[12px] font-medium"
            >
              Ask
            </button>
          </form>
        </div>
      )}

      {/* Centered Clock + 3 Tiles + 3 Pills + Calendar Card matching steps/117 */}
      <div className="max-w-[660px] mx-auto flex flex-col items-center pt-5">
        <div className="text-[40px] leading-[42px] font-semibold text-[#232333] tabular-nums tracking-[-0.02em]">
          {formattedClock}
        </div>
        <div className="mt-1.5 text-[16px] leading-[20px] font-normal text-[#040413]/55">
          {formattedFullDate}
        </div>

        {/* 3 Action Tiles: New meeting (orange + chevron), Join, Schedule */}
        <div className="mt-7 flex items-start justify-center gap-9 sm:gap-12">
          {/* New meeting */}
          <div className="relative flex flex-col items-center">
            <button
              type="button"
              disabled={creatingAction === "new"}
              onClick={() => onStartInstant(usePmi)}
              className="w-[56px] h-[56px] rounded-[20px] bg-[#FF742E] hover:bg-[#F25F16] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(255,116,46,0.28)] transition-transform active:scale-95 disabled:opacity-60"
            >
              <Video className="w-[26px] h-[26px] fill-current" />
            </button>
            <button
              type="button"
              onClick={() => setNewMenuOpen((v) => !v)}
              className="mt-2 inline-flex items-center gap-0.5 text-[13px] text-[#232333] hover:text-[#0D6BDE]"
            >
              <span>New meeting</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#5E6670]" />
            </button>

            {newMenuOpen && (
              <div
                role="dialog"
                aria-label="New meeting options"
                className="absolute top-[64px] left-1/2 -translate-x-1/2 w-[275px] rounded-[10px] bg-white border border-[#DFE3E8] shadow-[0_12px_24px_rgba(0,0,0,0.08),0_6px_12px_rgba(0,0,0,0.06)] p-3.5 z-30 animate-dropdown-fade text-left"
              >
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#ECEEF2]">
                  <div>
                    <div className="text-[13px] font-medium text-[#222325]">
                      Use my Personal Meeting ID (PMI)
                    </div>
                    <div className="text-[12px] text-[#5E6670] font-mono mt-0.5">
                      {user?.formatted_pmi || "842 519 3041"}
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={usePmi}
                    onClick={() => setUsePmi((v) => !v)}
                    className={`w-9 h-5 rounded-full relative transition-colors shrink-0 ${
                      usePmi ? "bg-[#0D6BDE]" : "bg-[#8E95A0]"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                        usePmi ? "left-[18px]" : "left-0.5"
                      }`}
                    />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setNewMenuOpen(false);
                    onStartInstant(usePmi);
                  }}
                  className="mt-2.5 w-full h-8 rounded-lg bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[12.5px] font-semibold"
                >
                  Start Instant Meeting
                </button>
              </div>
            )}
          </div>

          {/* Join */}
          <button
            type="button"
            onClick={onOpenJoin}
            className="flex flex-col items-center group"
          >
            <span className="w-[56px] h-[56px] rounded-[20px] bg-[#0E71EB] group-hover:bg-[#0B5CFF] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(14,113,235,0.24)] transition-transform active:scale-95">
              <PlusSquare className="w-[26px] h-[26px]" />
            </span>
            <span className="mt-2 text-[13px] text-[#232333]">Join</span>
          </button>

          {/* Schedule */}
          <button
            type="button"
            onClick={onOpenSchedule}
            className="flex flex-col items-center group"
          >
            <span className="w-[56px] h-[56px] rounded-[20px] bg-[#0E71EB] group-hover:bg-[#0B5CFF] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(14,113,235,0.24)] transition-transform active:scale-95">
              <Calendar className="w-[26px] h-[26px]" />
            </span>
            <span className="mt-2 text-[13px] text-[#232333]">Schedule</span>
          </button>
        </div>

        {/* 3 Shortcut Pills Row: Recordings, Summaries, My Notes */}
        <div className="mt-8 w-full grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => onOpenSubView("recordings")}
            className="h-[56px] px-4 rounded-[16px] bg-white border border-[#DFE3E8] hover:border-[#B6C2D2] hover:bg-[#F9FBFE] flex items-center gap-3 text-left transition-colors"
          >
            <span className="w-8 h-8 rounded-[10px] bg-rose-50 text-[#E02828] flex items-center justify-center shrink-0">
              <Disc className="w-4 h-4" />
            </span>
            <span className="text-[14px] font-medium text-[#232333]">
              Recordings
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenSubView("summaries")}
            className="h-[56px] px-4 rounded-[16px] bg-white border border-[#DFE3E8] hover:border-[#B6C2D2] hover:bg-[#F9FBFE] flex items-center gap-3 text-left transition-colors"
          >
            <span className="w-8 h-8 rounded-[10px] bg-indigo-50 text-[#5B5CE6] flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4" />
            </span>
            <span className="text-[14px] font-medium text-[#232333]">
              Summaries
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenSubView("notes")}
            className="h-[56px] px-4 rounded-[16px] bg-white border border-[#DFE3E8] hover:border-[#B6C2D2] hover:bg-[#F9FBFE] flex items-center gap-3 text-left transition-colors"
          >
            <span className="w-8 h-8 rounded-[10px] bg-blue-50 text-[#0E71EB] flex items-center justify-center shrink-0">
              <PenLine className="w-4 h-4" />
            </span>
            <span className="text-[14px] font-medium text-[#232333]">
              My Notes
            </span>
          </button>
        </div>

        {/* Today Calendar Card matching steps/117 */}
        <div className="mt-4 w-full rounded-[16px] border border-[#DFE3E8] bg-white overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#ECEEF2] flex items-center justify-between">
            <span className="w-6" />
            <button
              type="button"
              onClick={() => setDayOffset(0)}
              className="inline-flex items-center gap-1 text-[14px] font-semibold text-[#222325] hover:text-[#0D6BDE]"
            >
              <span>{selectedDayLabel}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#5E6670]" />
            </button>
            <button
              type="button"
              onClick={onOpenMeetingsTab}
              title="Open Meetings"
              className="p-1 rounded hover:bg-[#F4F6FA] text-[#5E6670]"
            >
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>

          <div className="px-4 py-2 border-b border-[#ECEEF2] flex items-center justify-between text-[12px]">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setDayOffset(0)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#DFE3E8] hover:bg-[#F4F6FA] text-[#222325]"
              >
                <Calendar className="w-3 h-3" />
                <span>Today</span>
              </button>
              <button
                type="button"
                onClick={() => setDayOffset((d) => d - 1)}
                aria-label="Previous day"
                className="p-1 rounded hover:bg-[#F4F6FA] text-[#5E6670]"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDayOffset((d) => d + 1)}
                aria-label="Next day"
                className="p-1 rounded hover:bg-[#F4F6FA] text-[#5E6670]"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={onOpenMeetingsTab}
              aria-label="More calendar actions"
              className="p-1 rounded hover:bg-[#F4F6FA] text-[#5E6670]"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>

          {dayMeetings.length === 0 ? (
            <div className="py-12 px-4 flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-full bg-[#F1F4FA] text-[#8E9DC0] flex items-center justify-center mb-3">
                <Umbrella className="w-6 h-6" />
              </div>
              <p className="text-[13px] text-[#5E6670]">
                No meetings scheduled.
              </p>
            </div>
          ) : (
            <div className="p-3 space-y-2.5">
              {dayMeetings.map((m) => (
                <MeetingCard
                  key={m.id}
                  meeting={m}
                  variant={m.status === "live" ? "live" : "upcoming"}
                  onStart={onStartOrJoin}
                  onCopyInvite={onCopyInvite}
                  onViewInvite={onShowInvite}
                  onDelete={onDeleteMeeting}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upcoming & Recent SQLite Meetings Overview below the fold */}
      {(liveMeetings.length > 0 ||
        upcomingMeetings.length > 0 ||
        recentMeetings.length > 0) && (
        <div className="max-w-[960px] mx-auto mt-10 pt-8 border-t border-[#ECEEF2] grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-bold text-[#222325]">
                Upcoming Meetings ({upcomingMeetings.length + liveMeetings.length})
              </h2>
              <button
                type="button"
                onClick={onOpenSchedule}
                className="text-[12.5px] font-semibold text-[#0D6BDE] hover:underline"
              >
                + Schedule
              </button>
            </div>
            {[...liveMeetings, ...upcomingMeetings].length === 0 ? (
              <p className="text-[13px] text-[#5E6670]">No upcoming meetings.</p>
            ) : (
              [...liveMeetings, ...upcomingMeetings].map((m) => (
                <MeetingCard
                  key={m.id}
                  meeting={m}
                  variant={m.status === "live" ? "live" : "upcoming"}
                  onStart={onStartOrJoin}
                  onCopyInvite={onCopyInvite}
                  onViewInvite={onShowInvite}
                  onDelete={onDeleteMeeting}
                />
              ))
            )}
          </div>

          <div className="space-y-3">
            <h2 className="text-[16px] font-bold text-[#222325]">
              Recent Meetings ({recentMeetings.length})
            </h2>
            {recentMeetings.length === 0 ? (
              <p className="text-[13px] text-[#5E6670]">No recent meetings yet.</p>
            ) : (
              recentMeetings.map((m) => (
                <MeetingCard
                  key={m.id}
                  meeting={m}
                  variant="recent"
                  onStart={onStartOrJoin}
                  onCopyInvite={onCopyInvite}
                  onViewInvite={onShowInvite}
                  onDelete={onDeleteMeeting}
                />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
