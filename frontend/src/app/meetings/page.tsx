"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Calendar, Clock, Copy, Play, Plus, Trash2, Video } from "lucide-react";
import { ZoomPortalLayout } from "@/components/portal/ZoomPortalLayout";
import { ToastContainer, useToast } from "@/components/ui/Toast";
import { api, formatZoomInvitation } from "@/lib/api";
import type { DashboardData, Meeting } from "@/types/zoom";

interface SavedTemplate {
  id: string;
  topic: string;
  duration_minutes: number;
  agenda?: string;
  saved_at: string;
}

function MeetingsListContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const { toasts, pushToast, dismiss } = useToast();

  const [tab, setTab] = useState<"upcoming" | "previous" | "pmi" | "templates">(
    "upcoming"
  );
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState<SavedTemplate[]>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getDashboard();
      setDashboard(data);
    } catch {
      pushToast("Unable to load meetings", "error");
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    loadData();
    try {
      const raw = localStorage.getItem("zoom_meeting_templates");
      if (raw) setTemplates(JSON.parse(raw));
    } catch {}
  }, [loadData]);

  const user = dashboard?.user || null;

  const filterMatches = useCallback(
    (items: Meeting[]) => {
      const q = initialQuery.trim().toLowerCase();
      if (!q) return items;
      return items.filter(
        (m) =>
          m.topic.toLowerCase().includes(q) ||
          m.meeting_number.includes(q.replace(/\D/g, "") || q)
      );
    },
    [initialQuery]
  );

  const upcomingRows = useMemo(
    () =>
      filterMatches([
        ...(dashboard?.live_meetings || []),
        ...(dashboard?.upcoming_meetings || []),
      ]),
    [dashboard, filterMatches]
  );

  const previousRows = useMemo(
    () => filterMatches(dashboard?.recent_meetings || []),
    [dashboard, filterMatches]
  );

  const handleStart = async (meeting: Meeting) => {
    await api.startMeeting(meeting.meeting_number).catch(() => {});
    const qs = new URLSearchParams({
      host: "true",
      name: user?.display_name || "Shivam Thakur",
    });
    router.push(`/meeting/${meeting.meeting_number}?${qs.toString()}`);
  };

  const handleDelete = async (meeting: Meeting) => {
    try {
      await api.deleteMeeting(meeting.meeting_number);
      pushToast(`Deleted "${meeting.topic}"`, "info");
      await loadData();
    } catch {
      pushToast("Could not delete meeting", "error");
    }
  };

  const rows = tab === "upcoming" ? upcomingRows : previousRows;

  return (
    <ZoomPortalLayout user={user} activeItem="Meetings">
      <div className="max-w-[980px]">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
          <h1 className="text-[24px] font-semibold text-[#232333]">Meetings</h1>
          <div className="flex items-center gap-2.5">
            <Link
              href="/workspace"
              className="h-[34px] px-3.5 rounded-[10px] border border-[#D4DAE3] bg-white hover:bg-[#F7F8FA] text-[#232333] text-[13px] font-medium inline-flex items-center"
            >
              Open Workplace
            </Link>
            <Link
              href="/meeting/schedule"
              className="h-[34px] px-4 rounded-[10px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[13px] font-medium inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Schedule a Meeting
            </Link>
          </div>
        </div>

        {/* Portal Tabs matching zoom.us/meeting */}
        <div className="border-b border-[#ECEEF2] flex items-center gap-3 sm:gap-6 text-[12.5px] sm:text-[14px] overflow-x-auto whitespace-nowrap">
          {[
            { id: "upcoming", label: `Upcoming (${upcomingRows.length})` },
            { id: "previous", label: `Previous (${previousRows.length})` },
            { id: "pmi", label: "Personal Room" },
            { id: "templates", label: "Meeting Templates", mobileLabel: "Templates" },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`pb-3 border-b-2 transition-colors ${
                  active
                    ? "border-[#0D6BDE] text-[#0D6BDE] font-semibold"
                    : "border-transparent text-[#5E6670] hover:text-[#232333]"
                }`}
              >
                {item.mobileLabel ? (
                  <>
                    <span className="sm:hidden">{item.mobileLabel}</span>
                    <span className="hidden sm:inline">{item.label}</span>
                  </>
                ) : (
                  item.label
                )}
              </button>
            );
          })}
        </div>

        {tab === "pmi" ? (
          <div className="mt-6 rounded-[12px] border border-[#ECEEF2] p-6 space-y-4">
            <div className="text-[16px] font-semibold text-[#232333]">
              {user?.display_name || "Shivam Thakur"}&apos;s Personal Meeting Room
            </div>
            <div className="grid sm:grid-cols-[160px_1fr] gap-2 text-[14px]">
              <span className="text-[#5E6670]">Personal Meeting ID</span>
              <span className="font-mono text-[#232333]">
                {user?.formatted_pmi || "842 519 3041"}
              </span>
            </div>
            <div className="pt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  const created = await api.createMeeting({
                    topic: `${user?.display_name || "Shivam Thakur"}'s Personal Meeting Room`,
                    meeting_type: 1,
                    duration_minutes: 45,
                    use_pmi: true,
                  });
                  router.push(
                    `/meeting/${created.meeting_number}?host=true&name=${encodeURIComponent(
                      user?.display_name || "Shivam Thakur"
                    )}`
                  );
                }}
                className="h-[34px] px-4 rounded-[10px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[13px] font-medium inline-flex items-center gap-1.5"
              >
                <Video className="w-3.5 h-3.5" />
                Start Personal Room
              </button>
            </div>
          </div>
        ) : tab === "templates" ? (
          <div className="mt-6 space-y-3">
            {templates.length === 0 ? (
              <div className="rounded-[12px] border border-[#ECEEF2] p-8 text-center text-[13.5px] text-[#5E6670]">
                No meeting templates saved yet. Open any scheduled meeting and click{" "}
                <strong>Save as Template</strong>.
              </div>
            ) : (
              templates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="rounded-[12px] border border-[#ECEEF2] p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-[14.5px] font-semibold text-[#232333]">
                      {tpl.topic}
                    </div>
                    <div className="text-[12.5px] text-[#5E6670]">
                      Duration: {tpl.duration_minutes} min
                    </div>
                  </div>
                  <Link
                    href={`/meeting/schedule?topic=${encodeURIComponent(tpl.topic)}`}
                    className="h-8 px-3.5 rounded-[8px] bg-[#F1F4F6] hover:bg-[#E4E9EF] text-[#0D6BDE] text-[13px] font-medium inline-flex items-center"
                  >
                    Use Template
                  </Link>
                </div>
              ))
            )}
          </div>
        ) : loading ? (
          <div className="py-10 text-[13.5px] text-[#5E6670]">
            Loading your meetings...
          </div>
        ) : rows.length === 0 ? (
          <div className="mt-8 rounded-[12px] border border-[#ECEEF2] p-10 text-center space-y-3">
            <Calendar className="w-8 h-8 text-[#8E95A0] mx-auto" />
            <div className="text-[15px] font-semibold text-[#232333]">
              No {tab} meetings found
            </div>
            <p className="text-[13px] text-[#5E6670]">
              Schedule a new Zoom meeting to manage time, passcode, and calendar links here.
            </p>
            <Link
              href="/meeting/schedule"
              className="inline-flex items-center h-9 px-4 rounded-[10px] bg-[#0D6BDE] text-white text-[13px] font-medium"
            >
              Schedule a Meeting
            </Link>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-[#ECEEF2]">
            {rows.map((m) => {
              const dt = new Date(m.start_time);
              const dateLabel = dt.toLocaleDateString([], {
                weekday: "short",
                month: "short",
                day: "numeric",
              });
              const timeLabel = dt.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <div
                  key={m.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group hover:bg-[#F9FAFC] px-2 -mx-2 rounded-lg transition-colors"
                >
                  <div className="flex items-start gap-6 min-w-0">
                    <div className="w-[130px] shrink-0 text-[13px] text-[#5E6670]">
                      <div className="font-medium text-[#232333]">{dateLabel}</div>
                      <div className="inline-flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" />
                        {timeLabel}
                      </div>
                    </div>

                    <div className="min-w-0">
                      <Link
                        href={`/meetings/${m.meeting_number}`}
                        className="text-[15px] font-semibold text-[#232333] hover:text-[#0D6BDE] truncate block"
                      >
                        {m.topic}
                      </Link>
                      <div className="mt-0.5 text-[12.5px] text-[#5E6670] flex flex-wrap items-center gap-3">
                        <span>Meeting ID: {m.formatted_meeting_number}</span>
                        <span>{m.duration_minutes} min</span>
                        {m.status === "live" && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                            Live
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStart(m)}
                      className="h-8 px-3.5 rounded-[8px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[13px] font-medium inline-flex items-center gap-1.5"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      {tab === "previous" ? "Restart" : "Start"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(formatZoomInvitation(m));
                        pushToast("Invitation copied");
                      }}
                      className="h-8 px-3 rounded-[8px] border border-[#D4DAE3] bg-white hover:bg-[#F4F6FA] text-[#232333] text-[12.5px] font-medium inline-flex items-center gap-1"
                    >
                      <Copy className="w-3.5 h-3.5 text-[#5E6670]" />
                      Copy Invite
                    </button>
                    <Link
                      href={`/meeting/schedule?edit=${m.meeting_number}`}
                      className="h-8 px-3 rounded-[8px] border border-[#D4DAE3] bg-white hover:bg-[#F4F6FA] text-[#232333] text-[12.5px] font-medium inline-flex items-center"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(m)}
                      aria-label={`Delete ${m.topic}`}
                      className="w-8 h-8 rounded-[8px] text-[#5E6670] hover:text-[#E02828] hover:bg-red-50 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </ZoomPortalLayout>
  );
}

export default function MeetingsPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-[14px] text-[#5E6670]">
          Loading Meetings...
        </div>
      }
    >
      <MeetingsListContent />
    </Suspense>
  );
}
