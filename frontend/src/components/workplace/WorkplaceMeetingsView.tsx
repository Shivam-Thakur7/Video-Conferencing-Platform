"use client";

import React, { useState } from "react";
import {
  CalendarPlus,
  Check,
  Copy,
  Edit3,
  Play,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { buildInviteUrl, formatZoomInvitation } from "@/lib/api";
import type { Meeting, User } from "@/types/zoom";

interface WorkplaceMeetingsViewProps {
  user: User | null;
  upcomingMeetings: Meeting[];
  recentMeetings: Meeting[];
  onRefresh: () => void;
  onStartPmi: () => void;
  onStartMeeting: (m: Meeting) => void;
  onDeleteMeeting: (m: Meeting) => void;
  onScheduleNew: () => void;
}

export function WorkplaceMeetingsView({
  user,
  upcomingMeetings,
  recentMeetings,
  onRefresh,
  onStartPmi,
  onStartMeeting,
  onDeleteMeeting,
  onScheduleNew,
}: WorkplaceMeetingsViewProps) {
  const [selectedId, setSelectedId] = useState<string>("pmi");
  const [showInviteText, setShowInviteText] = useState(false);
  const [copied, setCopied] = useState(false);

  const allMeetings = [...upcomingMeetings, ...recentMeetings];
  const selectedMeeting =
    selectedId === "pmi"
      ? null
      : allMeetings.find((m) => m.id === selectedId) || null;

  const pmiFormatted = user?.formatted_pmi || "842 519 3041";
  const pmiDigits = user?.pmi || "8425193041";
  const pmiInviteText = `${user?.display_name || "Shivam Thakur"} is inviting you to a Personal Meeting Room.\n\nJoin Zoom Meeting\n${
    typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"
  }/meeting/${pmiDigits}\n\nMeeting ID: ${pmiFormatted}`;

  const copyText = async (txt: string) => {
    await navigator.clipboard.writeText(txt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="h-full flex flex-col md:flex-row min-h-0 overflow-hidden bg-white">
      {/* Left 328px Upcoming / PMI List matching steps/146 */}
      <div className="w-full md:w-[300px] lg:w-[348px] max-h-[250px] md:max-h-none border-b md:border-b-0 md:border-r border-[#ECEEF2] flex flex-col shrink-0">
        <div className="px-4 py-3 flex items-center justify-between border-b border-[#F2F4F8]">
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Refresh meetings"
            className="p-1.5 rounded-lg text-[#5E6670] hover:bg-[#F4F6FA]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <span className="text-[14px] font-semibold text-[#222325]">
            Upcoming
          </span>
          <button
            type="button"
            onClick={onScheduleNew}
            className="text-[12.5px] font-medium text-[#0D6BDE] hover:underline"
          >
            + Schedule
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
          {/* Primary Blue PMI Card */}
          <button
            type="button"
            onClick={() => setSelectedId("pmi")}
            className={`w-full h-[78px] rounded-[12px] px-4 flex flex-col items-center justify-center transition-colors ${
              selectedId === "pmi"
                ? "bg-[#0E71EB] text-white shadow-sm"
                : "bg-[#F4F6FA] text-[#222325] hover:bg-[#E8F0FD]"
            }`}
          >
            <span className="text-[16px] font-semibold tabular-nums">
              {pmiFormatted}
            </span>
            <span
              className={`text-[12px] mt-0.5 ${
                selectedId === "pmi" ? "text-white/90" : "text-[#5E6670]"
              }`}
            >
              My Personal Meeting ID (PMI)
            </span>
          </button>

          {allMeetings.length === 0 ? (
            <div className="py-12 text-center text-[13px] text-[#8E95A0]">
              No upcoming meetings
            </div>
          ) : (
            allMeetings.map((m) => {
              const active = selectedId === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedId(m.id)}
                  className={`w-full text-left p-3 rounded-[10px] border transition-colors ${
                    active
                      ? "bg-[#E7F1FD] border-[#A8CCF8]"
                      : "bg-white border-transparent hover:bg-[#F6F8FB]"
                  }`}
                >
                  <div className="text-[11.5px] text-[#5E6670]">
                    {m.status === "ended" ? "Recent • " : ""}
                    {new Date(m.start_time).toLocaleString([], {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </div>
                  <div className="text-[13.5px] font-semibold text-[#222325] truncate mt-0.5">
                    {m.topic}
                  </div>
                  <div className="text-[11.5px] font-mono text-[#6E7680] mt-0.5">
                    ID: {m.formatted_meeting_number}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="border-t border-[#ECEEF2] py-2.5 text-center">
          <button
            type="button"
            onClick={onScheduleNew}
            className="inline-flex items-center gap-1.5 text-[13px] text-[#0D6BDE] hover:underline font-medium"
          >
            <CalendarPlus className="w-4 h-4" />
            <span>Add a calendar</span>
          </button>
        </div>
      </div>

      {/* Right Detail View matching steps/146 */}
      <div className="flex-1 p-6 sm:p-10 overflow-y-auto">
        {!selectedMeeting ? (
          <div className="max-w-[540px] space-y-5">
            <h1 className="text-[22px] font-bold text-[#222325]">
              My Personal Meeting ID (PMI)
            </h1>
            <div className="text-[14px] text-[#454D58] tabular-nums">
              {pmiFormatted}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onStartPmi}
                className="h-[34px] px-5 rounded-[8px] bg-[#0E72ED] hover:bg-[#0B5CFF] text-white text-[13.5px] font-medium inline-flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Start
              </button>
              <button
                type="button"
                onClick={() => copyText(pmiInviteText)}
                className="h-[34px] px-4 rounded-[8px] border border-[#DFE3E8] bg-white hover:bg-[#F4F6FA] text-[#222325] text-[13.5px] font-medium inline-flex items-center gap-1.5"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copied ? "Copied" : "Copy Invitation"}
              </button>
              <button
                type="button"
                onClick={onScheduleNew}
                className="h-[34px] px-4 rounded-[8px] border border-[#DFE3E8] bg-white hover:bg-[#F4F6FA] text-[#222325] text-[13.5px] font-medium inline-flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit
              </button>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowInviteText((v) => !v)}
                className="text-[13px] text-[#0D6BDE] hover:underline font-medium"
              >
                {showInviteText
                  ? "Hide Meeting Invitation"
                  : "Show Meeting Invitation"}
              </button>
              {showInviteText && (
                <pre className="mt-3 p-4 rounded-xl bg-[#F7F8FA] border border-[#ECEEF2] text-[12.5px] font-mono text-[#222325] whitespace-pre-wrap">
                  {pmiInviteText}
                </pre>
              )}
            </div>
          </div>
        ) : (
          <div className="max-w-[560px] space-y-5">
            <h1 className="text-[22px] font-bold text-[#222325]">
              {selectedMeeting.topic}
            </h1>
            <div className="space-y-1 text-[13.5px] text-[#5E6670]">
              <div>
                Time: {new Date(selectedMeeting.start_time).toLocaleString()} (
                {selectedMeeting.duration_minutes} min)
              </div>
              <div>
                Meeting ID:{" "}
                <span className="font-mono text-[#222325]">
                  {selectedMeeting.formatted_meeting_number}
                </span>
              </div>
              <div>
                Passcode:{" "}
                <span className="font-mono text-[#222325]">
                  {selectedMeeting.passcode}
                </span>
              </div>
              <div>Invite URL: {buildInviteUrl(selectedMeeting)}</div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onStartMeeting(selectedMeeting)}
                className="h-[34px] px-5 rounded-[8px] bg-[#0E72ED] hover:bg-[#0B5CFF] text-white text-[13.5px] font-medium inline-flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {selectedMeeting.status === "ended" ? "Restart" : "Start"}
              </button>
              <button
                type="button"
                onClick={() => copyText(formatZoomInvitation(selectedMeeting))}
                className="h-[34px] px-4 rounded-[8px] border border-[#DFE3E8] bg-white hover:bg-[#F4F6FA] text-[#222325] text-[13.5px] font-medium inline-flex items-center gap-1.5"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copied ? "Copied" : "Copy Invitation"}
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteMeeting(selectedMeeting);
                  setSelectedId("pmi");
                }}
                className="h-[34px] px-3.5 rounded-[8px] border border-red-200 text-red-600 hover:bg-red-50 text-[13px] font-medium inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
