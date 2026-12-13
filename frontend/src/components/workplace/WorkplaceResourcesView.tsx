"use client";

import React, { useState } from "react";
import { ArrowLeft, Disc, FileText, PenLine, Play } from "lucide-react";
import type { WorkplaceSubViewId } from "@/components/workplace/WorkplaceShell";
import type { Meeting } from "@/types/zoom";

export function WorkplaceResourcesView({
  view,
  recentMeetings,
  onBackHome,
  onStartMeeting,
}: {
  view: WorkplaceSubViewId;
  recentMeetings: Meeting[];
  onBackHome: () => void;
  onStartMeeting: (m: Meeting) => void;
}) {
  const [scratchNote, setScratchNote] = useState("");

  const meta =
    view === "recordings"
      ? { title: "Recordings", icon: <Disc className="w-5 h-5 text-[#E02828]" /> }
      : view === "summaries"
      ? { title: "AI Meeting Summaries", icon: <FileText className="w-5 h-5 text-[#5B5CE6]" /> }
      : { title: "My Notes", icon: <PenLine className="w-5 h-5 text-[#0E71EB]" /> };

  return (
    <div className="h-full overflow-y-auto p-6 sm:p-8 bg-white">
      <div className="max-w-[820px] mx-auto space-y-5">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0D6BDE] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <div className="flex items-center gap-2.5 pb-4 border-b border-[#ECEEF2]">
          {meta.icon}
          <h1 className="text-[20px] font-bold text-[#222325]">{meta.title}</h1>
        </div>

        {view === "notes" ? (
          <div className="space-y-3">
            <p className="text-[13px] text-[#5E6670]">
              Capture quick meeting takeaways alongside your saved live meeting notes.
            </p>
            <textarea
              rows={8}
              value={scratchNote}
              onChange={(e) => setScratchNote(e.target.value)}
              placeholder="Start typing a new Zoom Note..."
              className="w-full p-4 rounded-xl border border-[#C1C6CE] text-[14px] focus:outline-none focus:border-[#0D6BDE]"
            />
          </div>
        ) : recentMeetings.length === 0 ? (
          <p className="text-[13.5px] text-[#5E6670]">
            No completed meetings available yet. Start or host a meeting first.
          </p>
        ) : (
          <div className="space-y-3">
            {recentMeetings.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-[#E5E8EE] p-4 flex items-center justify-between gap-4 hover:bg-[#FAFBFD]"
              >
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-[#222325] truncate">
                    {m.topic}
                  </div>
                  <div className="text-[12.5px] text-[#5E6670] mt-0.5">
                    {new Date(m.start_time).toLocaleString()} • {m.duration_minutes} min • ID:{" "}
                    {m.formatted_meeting_number}
                  </div>
                  {view === "summaries" && m.agenda && (
                    <p className="text-[12.5px] text-[#454D58] mt-1.5">
                      Summary agenda: {m.agenda}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onStartMeeting(m)}
                  className="h-8 px-3.5 rounded-lg bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[12.5px] font-medium inline-flex items-center gap-1 shrink-0"
                >
                  <Play className="w-3 h-3 fill-current" />
                  Restart
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
