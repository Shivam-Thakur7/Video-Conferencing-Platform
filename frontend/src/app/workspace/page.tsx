"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, CheckCircle2, Clock, Sparkles, Video } from "lucide-react";
import { ActionTileGrid } from "@/components/dashboard/ActionTileGrid";
import { ClockOverviewCard } from "@/components/dashboard/ClockOverviewCard";
import { JoinModal } from "@/components/dashboard/JoinModal";
import { MeetingCard } from "@/components/dashboard/MeetingCard";
import { ScheduleModal } from "@/components/dashboard/ScheduleModal";
import {
  InvitePreviewModal,
  SettingsModal,
} from "@/components/dashboard/SettingsAndInviteModals";
import { TopNavbar } from "@/components/dashboard/TopNavbar";
import { ToastContainer, useToast } from "@/components/ui/Toast";
import type { DashboardTabId, MeetActionId, TileActionId } from "@/config/zoomData";
import { api, formatZoomInvitation } from "@/lib/api";
import type { DashboardData, Meeting, User } from "@/types/zoom";

export default function HomeDashboardPage() {
  const router = useRouter();
  const { toasts, pushToast, dismiss } = useToast();

  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<DashboardTabId>("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [creatingAction, setCreatingAction] = useState<TileActionId | null>(null);

  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [previewMeeting, setPreviewMeeting] = useState<Meeting | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      const data = await api.getDashboard();
      setDashboard(data);
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Failed to connect to backend API",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const user = dashboard?.user || null;

  const handleInstantMeeting = async (options?: {
    usePmi?: boolean;
    shareScreen?: boolean;
    sourceTile?: TileActionId;
  }) => {
    setCreatingAction(options?.sourceTile || "new");
    try {
      const hostName = user?.display_name || "Zoom Host";
      const created = await api.createMeeting({
        topic: options?.usePmi
          ? `${hostName}'s Personal Meeting Room`
          : options?.shareScreen
          ? `${hostName}'s Screen Share`
          : `${hostName}'s Instant Meeting`,
        meeting_type: 1,
        duration_minutes: 45,
        use_pmi: Boolean(options?.usePmi),
      });
      const qs = new URLSearchParams({
        host: "true",
        name: hostName,
        ...(options?.shareScreen ? { share: "true" } : {}),
      });
      router.push(`/meeting/${created.meeting_number}?${qs.toString()}`);
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Could not create instant meeting",
        "error"
      );
      setCreatingAction(null);
    }
  };

  const handleStartOrJoinMeeting = async (meeting: Meeting) => {
    try {
      if (meeting.status !== "live") {
        await api.startMeeting(meeting.meeting_number);
      }
      const qs = new URLSearchParams({
        host: "true",
        name: user?.display_name || "Shivam Tiwari",
      });
      router.push(`/meeting/${meeting.meeting_number}?${qs.toString()}`);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Unable to start meeting", "error");
    }
  };

  const handleCopyInvite = async (meeting: Meeting) => {
    await navigator.clipboard.writeText(formatZoomInvitation(meeting));
    pushToast(`Copied invitation for "${meeting.topic}"`);
  };

  const handleDeleteMeeting = async (meeting: Meeting) => {
    try {
      await api.deleteMeeting(meeting.meeting_number);
      pushToast(`Removed "${meeting.topic}"`, "info");
      await loadDashboard();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Failed to delete meeting", "error");
    }
  };

  const handleTileAction = (id: TileActionId) => {
    if (id === "new") handleInstantMeeting({ sourceTile: "new" });
    else if (id === "share") handleInstantMeeting({ shareScreen: true, sourceTile: "share" });
    else if (id === "join") setJoinModalOpen(true);
    else if (id === "schedule") setScheduleModalOpen(true);
  };

  const handleMeetAction = (id: MeetActionId) => {
    if (id === "host") handleInstantMeeting();
    else if (id === "pmi") handleInstantMeeting({ usePmi: true });
    else if (id === "join") setJoinModalOpen(true);
    else if (id === "schedule") setScheduleModalOpen(true);
  };

  const filterList = useCallback(
    (items: Meeting[]) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return items;
      const qDigits = q.replace(/\D/g, "");
      return items.filter(
        (m) =>
          m.topic.toLowerCase().includes(q) ||
          (m.agenda && m.agenda.toLowerCase().includes(q)) ||
          (qDigits && m.meeting_number.includes(qDigits))
      );
    },
    [searchQuery]
  );

  const liveMeetings = useMemo(
    () => filterList(dashboard?.live_meetings || []),
    [dashboard, filterList]
  );
  const upcomingMeetings = useMemo(
    () => filterList(dashboard?.upcoming_meetings || []),
    [dashboard, filterList]
  );
  const recentMeetings = useMemo(
    () => filterList(dashboard?.recent_meetings || []),
    [dashboard, filterList]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FB]">
      <TopNavbar
        user={user}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab === "settings") {
            setSettingsModalOpen(true);
          } else {
            setActiveTab(tab);
          }
        }}
        onMeetAction={handleMeetAction}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenSettings={() => setSettingsModalOpen(true)}
        onCopyPmi={async () => {
          if (!user) return;
          await navigator.clipboard.writeText(user.formatted_pmi);
          pushToast(`Personal Meeting ID (${user.formatted_pmi}) copied`);
        }}
      />

      {/* Hero Workplace Command Deck (zoom.com radial blue + Newsreader + Workplace Action Tiles) */}
      <section className="zoom-hero-gradient text-white border-b border-white/10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
          {/* Announcement Pill matching zoom.com */}
          <div className="mb-7 inline-flex flex-wrap items-center gap-3 px-4 py-2 rounded-xl bg-white/8 border border-white/15 text-[13px]">
            <span className="inline-flex items-center gap-1.5 text-white/90">
              <Sparkles className="w-3.5 h-3.5 text-[#8AB4FF]" />
              WebRTC live video, real-time chat & host controls are active
            </span>
            <button
              type="button"
              onClick={() => setActiveTab("notes")}
              className="px-3 py-1 rounded-lg bg-gradient-to-r from-[#0B5CFF] to-[#9333EA] text-white text-[12px] font-semibold hover:opacity-95 transition-opacity"
            >
              Explore My Notes
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Greeting + 4 Signature Zoom Action Tiles */}
            <div className="lg:col-span-7 space-y-7">
              <div>
                <h1 className="font-serif text-[36px] sm:text-[46px] font-medium leading-[1.12] tracking-[-0.015em] text-white">
                  Find out what&apos;s possible when your team connects
                </h1>
                <p className="mt-2.5 text-[15px] text-white/80 max-w-xl">
                  Welcome back,{" "}
                  <span className="font-semibold text-white">
                    {user?.display_name || "Shivam Tiwari"}
                  </span>
                  . Start an instant room, join by Meeting ID, or schedule ahead.
                </p>
              </div>

              <ActionTileGrid
                onAction={handleTileAction}
                onUsePmi={() => handleInstantMeeting({ usePmi: true, sourceTile: "new" })}
                loadingAction={creatingAction}
              />
            </div>

            {/* Right: Live Clock + Up Next Card */}
            <div className="lg:col-span-5">
              <ClockOverviewCard
                liveMeeting={dashboard?.live_meetings[0] || null}
                nextMeeting={dashboard?.upcoming_meetings[0] || null}
                onStartMeeting={handleStartOrJoinMeeting}
                onCopyInvite={handleCopyInvite}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {activeTab === "notes" ? (
          <section className="bg-white rounded-2xl border border-[#E2E6EC] p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#EFF2F6]">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0B5CFF] bg-[#E6F0FF] px-2.5 py-1 rounded-full">
                  <Sparkles className="w-3.5 h-3.5" />
                  Zoom AI Companion • My Notes
                </span>
                <h2 className="mt-2 font-serif text-[28px] font-medium text-[#00053D]">
                  Meeting Summaries & Transcripts
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("home")}
                className="h-9 px-4 rounded-[12px] bg-[#E6F0FF] text-[#00053D] text-[13px] font-semibold self-start"
              >
                Back to Dashboard
              </button>
            </div>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentMeetings.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl border border-[#E2E6EC] p-4 bg-[#FAFBFE]"
                >
                  <div className="flex items-center justify-between text-[12px] text-[#5E6670]">
                    <span>{new Date(m.start_time).toLocaleDateString()}</span>
                    <span className="font-mono">{m.formatted_meeting_number}</span>
                  </div>
                  <h3 className="mt-1.5 text-[15px] font-semibold text-[#222325]">
                    {m.topic}
                  </h3>
                  <p className="mt-1.5 text-[13px] text-[#5E6670]">
                    {m.agenda || "Recorded session summary and action items."}
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-[12px] text-emerald-700 font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    {m.participant_count} attendees • {m.duration_minutes} min session
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <>
            {/* Live Meetings Strip */}
            {liveMeetings.length > 0 && (
              <section aria-labelledby="live-meetings-heading" className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2
                    id="live-meetings-heading"
                    className="flex items-center gap-2 text-[18px] font-bold text-[#00053D] tracking-tight"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    Active Live Meetings ({liveMeetings.length})
                  </h2>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {liveMeetings.map((meeting) => (
                    <MeetingCard
                      key={meeting.id}
                      meeting={meeting}
                      variant="live"
                      onStart={handleStartOrJoinMeeting}
                      onCopyInvite={handleCopyInvite}
                      onViewInvite={setPreviewMeeting}
                      onDelete={handleDeleteMeeting}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Upcoming & Recent Sections */}
            <div
              className={`grid grid-cols-1 ${
                activeTab === "meetings" ? "lg:grid-cols-1" : "lg:grid-cols-12"
              } gap-7`}
            >
              {/* Upcoming Meetings */}
              <section
                aria-labelledby="upcoming-meetings-heading"
                className={`${activeTab === "meetings" ? "" : "lg:col-span-7"} space-y-4`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[#E6F0FF] text-[#0B5CFF] flex items-center justify-center">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <h2
                        id="upcoming-meetings-heading"
                        className="text-[18px] font-bold text-[#00053D] tracking-tight"
                      >
                        Upcoming Meetings
                      </h2>
                      <p className="text-[12px] text-[#5E6670]">
                        Scheduled meetings ready to start or share
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setScheduleModalOpen(true)}
                    className="h-9 px-3.5 rounded-[10px] bg-[#0B5CFF] hover:bg-[#0047D6] text-white text-[13px] font-semibold transition-colors"
                  >
                    + Schedule
                  </button>
                </div>

                {loading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="h-32 rounded-2xl bg-white border border-[#E2E6EC] animate-pulse"
                      />
                    ))}
                  </div>
                ) : upcomingMeetings.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-8 text-center">
                    <Video className="w-8 h-8 text-[#0B5CFF] mx-auto mb-2 opacity-80" />
                    <p className="text-[14px] font-semibold text-[#222325]">
                      No upcoming meetings found
                    </p>
                    <p className="text-[13px] text-[#5E6670] mt-1">
                      Click <strong>Schedule</strong> above to plan your next meeting.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {upcomingMeetings.map((meeting) => (
                      <MeetingCard
                        key={meeting.id}
                        meeting={meeting}
                        variant="upcoming"
                        onStart={handleStartOrJoinMeeting}
                        onCopyInvite={handleCopyInvite}
                        onViewInvite={setPreviewMeeting}
                        onDelete={handleDeleteMeeting}
                      />
                    ))}
                  </div>
                )}
              </section>

              {/* Recent Meetings */}
              <section
                aria-labelledby="recent-meetings-heading"
                className={`${activeTab === "meetings" ? "" : "lg:col-span-5"} space-y-4`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[#EEF2F7] text-[#00053D] flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <h2
                        id="recent-meetings-heading"
                        className="text-[18px] font-bold text-[#00053D] tracking-tight"
                      >
                        Recent Meetings
                      </h2>
                      <p className="text-[12px] text-[#5E6670]">
                        Previous sessions & attendance history
                      </p>
                    </div>
                  </div>
                </div>

                {loading ? (
                  <div className="space-y-3">
                    {[1, 2].map((i) => (
                      <div
                        key={i}
                        className="h-28 rounded-2xl bg-white border border-[#E2E6EC] animate-pulse"
                      />
                    ))}
                  </div>
                ) : recentMeetings.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-8 text-center text-[13px] text-[#5E6670]">
                    No recent meetings yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentMeetings.map((meeting) => (
                      <MeetingCard
                        key={meeting.id}
                        meeting={meeting}
                        variant="recent"
                        onStart={handleStartOrJoinMeeting}
                        onCopyInvite={handleCopyInvite}
                        onViewInvite={setPreviewMeeting}
                        onDelete={handleDeleteMeeting}
                      />
                    ))}
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </main>

      {/* Modals */}
      <JoinModal
        open={joinModalOpen}
        onClose={() => setJoinModalOpen(false)}
        defaultDisplayName={user?.display_name || "Shivam Tiwari"}
        onJoinedRedirect={({ meetingNumber, displayName, muteAudio, videoOff }) => {
          setJoinModalOpen(false);
          const qs = new URLSearchParams({
            name: displayName,
            audio: muteAudio ? "off" : "on",
            video: videoOff ? "off" : "on",
          });
          router.push(`/meeting/${meetingNumber}?${qs.toString()}`);
        }}
      />

      <ScheduleModal
        open={scheduleModalOpen}
        onClose={() => setScheduleModalOpen(false)}
        defaultHostName={user?.display_name || "Shivam Tiwari"}
        defaultPmiFormatted={user?.formatted_pmi || "842 519 3041"}
        onScheduled={async (created) => {
          await loadDashboard();
          setPreviewMeeting(created);
          pushToast(`Scheduled "${created.topic}"`);
        }}
      />

      <InvitePreviewModal
        meeting={previewMeeting}
        onClose={() => setPreviewMeeting(null)}
        onStart={handleStartOrJoinMeeting}
      />

      <SettingsModal
        open={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        user={user}
        onUserUpdated={(updated: User) => {
          setDashboard((prev) => (prev ? { ...prev, user: updated } : prev));
          pushToast("Profile settings updated");
        }}
      />

      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
