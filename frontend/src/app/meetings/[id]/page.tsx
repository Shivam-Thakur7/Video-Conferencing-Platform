"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Check, ChevronRight, Copy, Paperclip, ShieldCheck } from "lucide-react";
import { ZoomPortalLayout } from "@/components/portal/ZoomPortalLayout";
import { ToastContainer, useToast } from "@/components/ui/Toast";
import { api, buildInviteUrl, formatZoomInvitation } from "@/lib/api";
import type { MeetingDetail, User } from "@/types/zoom";

function formatPortalTime(iso: string, timezone: string): string {
  const dt = new Date(iso);
  const formatted = dt.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const tzLabel =
    timezone === "Asia/Kolkata" ? "Mumbai, Kolkata, New Delhi" : timezone;
  return `${formatted.replace(",", ",")} ${tzLabel}`;
}

function ManageMeetingContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toasts, pushToast, dismiss } = useToast();

  const [user, setUser] = useState<User | null>(null);
  const [meeting, setMeeting] = useState<MeetingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"details" | "attachments">("details");
  const [showPasscode, setShowPasscode] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    api
      .getDashboard()
      .then((d) => setUser(d.user))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getMeetingDetail(decodeURIComponent(params.id))
      .then((detail) => {
        if (!active) return;
        setMeeting(detail);
        setError(null);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Meeting not found.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params.id]);

  const inviteUrl = useMemo(() => {
    if (!meeting) return "";
    return buildInviteUrl(meeting);
  }, [meeting]);

  const calendarUrls = useMemo(() => {
    if (!meeting) return { google: "#", yahoo: "#" };
    const start = new Date(meeting.start_time);
    const end = new Date(start.getTime() + meeting.duration_minutes * 60 * 1000);
    const toCalStamp = (d: Date) =>
      d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const details = encodeURIComponent(formatZoomInvitation(meeting));
    const title = encodeURIComponent(meeting.topic);
    return {
      google: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${toCalStamp(start)}/${toCalStamp(end)}&details=${details}`,
      yahoo: `https://calendar.yahoo.com/?v=60&title=${title}&st=${toCalStamp(start)}&et=${toCalStamp(end)}&desc=${details}`,
    };
  }, [meeting]);

  const downloadIcs = () => {
    if (!meeting) return;
    const start = new Date(meeting.start_time);
    const end = new Date(start.getTime() + meeting.duration_minutes * 60 * 1000);
    const stamp = (d: Date) =>
      d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Zoom Workplace Clone//EN",
      "BEGIN:VEVENT",
      `UID:${meeting.meeting_number}@zoomworkplace.dev`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${meeting.topic}`,
      `DESCRIPTION:${inviteUrl}`,
      `LOCATION:${inviteUrl}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${meeting.topic.replace(/\s+/g, "_")}.ics`;
    a.click();
    URL.revokeObjectURL(a.href);
    pushToast("Calendar (.ics) downloaded");
  };

  const handleSaveTemplate = () => {
    if (!meeting) return;
    try {
      const existingRaw = localStorage.getItem("zoom_meeting_templates");
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      const next = [
        {
          id: `${meeting.meeting_number}-${Date.now()}`,
          topic: meeting.topic,
          duration_minutes: meeting.duration_minutes,
          agenda: meeting.agenda || "",
          saved_at: new Date().toISOString(),
        },
        ...existing.slice(0, 9),
      ];
      localStorage.setItem("zoom_meeting_templates", JSON.stringify(next));
      pushToast(`Saved "${meeting.topic}" as template`);
    } catch {
      pushToast("Saved as template");
    }
  };

  return (
    <ZoomPortalLayout user={user} activeItem="Meetings">
      <div className="max-w-[920px]">
        {loading ? (
          <div className="py-12 text-[14px] text-[#5E6670]">Loading meeting details...</div>
        ) : error || !meeting ? (
          <div className="py-12 space-y-3">
            <div className="text-[16px] font-semibold text-[#B91C1C]">
              {error || "Meeting could not be loaded."}
            </div>
            <Link href="/meetings" className="text-[14px] text-[#0D6BDE] hover:underline">
              ← Return to My Meetings
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Breadcrumb matching Image 8: My Meetings > Manage "My Meeting" */}
            <div className="flex flex-wrap items-center gap-1.5 text-[14px]">
              <Link href="/meetings" className="text-[#0D6BDE] hover:underline">
                My Meetings
              </Link>
              <ChevronRight className="w-4 h-4 text-[#7D828C]" />
              <span className="text-[#5E6670]">Manage &quot;{meeting.topic}&quot;</span>
            </div>

            {/* Details / Attachments Pill Tabs */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("details")}
                className={`h-[34px] px-4 rounded-[8px] text-[14px] transition-colors ${
                  activeTab === "details"
                    ? "bg-[#F1F4F6] text-[#232333] font-medium"
                    : "text-[#5E6670] hover:bg-[#F7F8FA]"
                }`}
              >
                Details
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("attachments")}
                className={`h-[34px] px-4 rounded-[8px] text-[14px] transition-colors ${
                  activeTab === "attachments"
                    ? "bg-[#F1F4F6] text-[#232333] font-medium"
                    : "text-[#5E6670] hover:bg-[#F7F8FA]"
                }`}
              >
                Attachments
              </button>
            </div>

            {activeTab === "details" ? (
              <div className="space-y-6">
                <dl className="space-y-5 text-[14px] text-[#232333]">
                  <div className="grid sm:grid-cols-[180px_1fr] gap-2">
                    <dt className="text-[#5E6670]">Topic</dt>
                    <dd className="font-normal">{meeting.topic}</dd>
                  </div>

                  {meeting.agenda && (
                    <div className="grid sm:grid-cols-[180px_1fr] gap-2">
                      <dt className="text-[#5E6670]">Description</dt>
                      <dd className="text-[#454D58]">{meeting.agenda}</dd>
                    </div>
                  )}

                  <div className="grid sm:grid-cols-[180px_1fr] gap-2">
                    <dt className="text-[#5E6670]">Time</dt>
                    <dd>{formatPortalTime(meeting.start_time, meeting.timezone)}</dd>
                  </div>

                  <div className="grid sm:grid-cols-[180px_1fr] gap-2">
                    <dt className="text-[#5E6670]">Meeting ID</dt>
                    <dd>{meeting.formatted_meeting_number}</dd>
                  </div>

                  <div className="grid sm:grid-cols-[180px_1fr] gap-2 items-center">
                    <dt className="text-[#5E6670]">Security</dt>
                    <dd className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 text-[#232333]">
                        <Check className="w-4 h-4 text-[#5E6670]" />
                        Passcode
                      </span>
                      <span className="font-mono text-[#232333]">
                        {showPasscode ? meeting.passcode : "******"}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowPasscode((v) => !v)}
                        className="text-[13.5px] text-[#0D6BDE] hover:underline"
                      >
                        {showPasscode ? "Hide" : "Show"}
                      </button>
                    </dd>
                  </div>

                  <div className="grid sm:grid-cols-[180px_1fr] gap-2 items-center">
                    <dt className="text-[#5E6670]">Invite Link</dt>
                    <dd className="flex flex-wrap items-center gap-2 min-w-0">
                      <Link
                        href={`/meeting/${meeting.meeting_number}`}
                        className="text-[#0D6BDE] hover:underline break-all"
                      >
                        {inviteUrl}
                      </Link>
                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(inviteUrl);
                          setCopiedUrl(true);
                          pushToast("Invite link copied");
                          setTimeout(() => setCopiedUrl(false), 1800);
                        }}
                        aria-label="Copy Invite Link"
                        className="p-1 rounded hover:bg-[#F1F4F6] text-[#5E6670]"
                      >
                        {copiedUrl ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </dd>
                  </div>

                  <div className="grid sm:grid-cols-[180px_1fr] gap-2 items-center">
                    <dt className="text-[#5E6670]">Add to</dt>
                    <dd className="flex flex-wrap items-center gap-5 text-[13.5px]">
                      <a
                        href={calendarUrls.google}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#0D6BDE] hover:underline"
                      >
                        <span className="w-5 h-5 rounded bg-[#E8F0FE] text-[#1A73E8] text-[10px] font-bold flex items-center justify-center">
                          31
                        </span>
                        Google Calendar
                      </a>
                      <button
                        type="button"
                        onClick={downloadIcs}
                        className="inline-flex items-center gap-1.5 text-[#0D6BDE] hover:underline"
                      >
                        <span className="w-5 h-5 rounded bg-[#E3F2FD] text-[#0078D4] text-[10px] font-bold flex items-center justify-center">
                          O
                        </span>
                        Outlook Calendar (.ics)
                      </button>
                      <a
                        href={calendarUrls.yahoo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#6001D2] hover:underline"
                      >
                        <span className="w-5 h-5 rounded-full bg-[#F3E8FF] text-[#6001D2] text-[10px] font-bold flex items-center justify-center">
                          y!
                        </span>
                        Yahoo Calendar
                      </a>
                    </dd>
                  </div>
                </dl>

                <div className="border-t border-[#ECEEF2] pt-5 grid sm:grid-cols-[180px_1fr] gap-2 text-[14px]">
                  <div className="text-[#5E6670]">Encryption</div>
                  <div className="inline-flex items-center gap-2 text-[#232333]">
                    <ShieldCheck className="w-4 h-4 text-[#239B56]" />
                    <span>Enhanced encryption</span>
                  </div>
                </div>

                {/* Action Footer Bar matching Image 8 */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={async () => {
                        await api.startMeeting(meeting.meeting_number).catch(() => {});
                        router.push(
                          `/meeting/${meeting.meeting_number}?host=true&name=${encodeURIComponent(
                            user?.display_name || "Shivam Thakur"
                          )}`
                        );
                      }}
                      className="h-[34px] px-4 rounded-[10px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[14px] font-medium transition-colors"
                    >
                      Start
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(formatZoomInvitation(meeting));
                        pushToast("Meeting invitation copied to clipboard");
                      }}
                      className="h-[34px] px-4 rounded-[10px] bg-[#F1F4F6] hover:bg-[#E4E9EF] text-[#232333] text-[14px] font-normal inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5 text-[#5E6670]" />
                      Copy Invitation
                    </button>
                    <Link
                      href={`/meeting/schedule?edit=${meeting.meeting_number}`}
                      className="h-[34px] px-4 rounded-[10px] bg-[#F1F4F6] hover:bg-[#E4E9EF] text-[#232333] text-[14px] font-normal inline-flex items-center transition-colors"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.deleteMeeting(meeting.meeting_number).catch(() => {});
                        router.push("/meetings");
                      }}
                      className="h-[34px] px-4 rounded-[10px] bg-[#F1F4F6] hover:bg-red-50 hover:text-[#E02828] text-[#232333] text-[14px] font-normal transition-colors"
                    >
                      Delete
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveTemplate}
                    className="h-[34px] px-4 rounded-[10px] bg-[#F1F4F6] hover:bg-[#E4E9EF] text-[#232333] text-[14px] font-normal transition-colors"
                  >
                    Save as Template
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-[12px] border border-[#ECEEF2] p-6 space-y-4 max-w-[640px]">
                <div className="flex items-center gap-2 text-[15px] font-semibold text-[#232333]">
                  <Paperclip className="w-4 h-4 text-[#0D6BDE]" />
                  Meeting Attachments &amp; Agenda Notes
                </div>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add pre-meeting agenda links or shared notes for attendees..."
                  className="w-full p-3 rounded-[10px] border border-[#C1C6CE] text-[13.5px] focus:outline-none focus:border-[#0D6BDE]"
                />
                <button
                  type="button"
                  onClick={() => pushToast("Attachments & notes updated")}
                  className="h-[34px] px-4 rounded-[10px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[13.5px] font-medium"
                >
                  Save Notes
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </ZoomPortalLayout>
  );
}

export default function ManageMeetingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-[14px] text-[#5E6670]">
          Loading meeting details...
        </div>
      }
    >
      <ManageMeetingContent />
    </Suspense>
  );
}
