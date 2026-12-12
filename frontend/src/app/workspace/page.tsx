"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  ChevronDown,
  Clock,
  Copy,
  MonitorUp,
  PlusSquare,
  Video,
} from "lucide-react";
import { JoinModal } from "@/components/dashboard/JoinModal";
import { MeetingCard } from "@/components/dashboard/MeetingCard";
import { ScheduleModal } from "@/components/dashboard/ScheduleModal";
import {
  InvitePreviewModal,
  SettingsModal,
} from "@/components/dashboard/SettingsAndInviteModals";
import { ToastContainer, useToast } from "@/components/ui/Toast";
import {
  WorkplaceShell,
  type WorkplaceRailId,
} from "@/components/workplace/WorkplaceShell";
import { WORKPLACE_ACTION_TILES, type TileActionId } from "@/config/zoomData";
import { api, formatZoomInvitation } from "@/lib/api";
import type { DashboardData, Meeting, User } from "@/types/zoom";

const TILE_ICONS: Record<TileActionId, React.ReactNode> = {
  new: <Video className="w-6 h-6 text-white fill-white/15" />,
  join: <PlusSquare className="w-6 h-6 text-white" />,
  schedule: <Calendar className="w-6 h-6 text-white" />,
  share: <MonitorUp className="w-6 h-6 text-white" />,
};

export default function WorkplaceDashboardPage() {
  const router = useRouter();
  const { toasts, pushToast, dismiss } = useToast();

  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeRail, setActiveRail] = useState<WorkplaceRailId>("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [creatingAction, setCreatingAction] = useState<TileActionId | null>(null);
  const [now, setNow] = useState<Date | null>(null);

  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [previewMeeting, setPreviewMeeting] = useState<Meeting | null>(null);

  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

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
      const hostName = user?.display_name || "Shivam Tiwari";
      const created = await api.createMeeting({
        topic: options?.usePmi
          ? `${hostName}'s Personal Meeting Room`
          : options?.shareScreen
          ? `${hostName}'s Screen Share`
          : `${hostName}'s Zoom Meeting`,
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

  const timeStr = now
    ? now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : "--:--";
  const dateStr = now
    ? now.toLocaleDateString([], {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "";

  return (
    <WorkplaceShell
      user={user}
      activeRail={activeRail}
      onSelectRail={setActiveRail}
      onOpenSettings={() => setSettingsModalOpen(true)}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="flex-1 overflow-y-auto bg-[#F8FAFC]">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-8">
          {/* Home View: Centered Digital Clock + 4 Signature 60x60 Workplace Action Tiles */}
          {activeRail === "home" && (
            <section className="bg-white rounded-2xl border border-[#E5E8EE] py-8 px-6 text-center shadow-[0_2px_12px_rgba(0,5,61,0.03)]">
              <div className="text-[36px] sm:text-[42px] font-semibold text-[#222325] tracking-tight leading-none tabular-nums">
                {timeStr}
              </div>
              <div className="mt-1.5 text-[13px] text-[#5E6670]">{dateStr}</div>

              <div className="mt-7 flex flex-wrap items-start justify-center gap-6 sm:gap-9">
                {WORKPLACE_ACTION_TILES.map((tile) => {
                  const isOrange = tile.variant === "orange";
                  const isLoading = creatingAction === tile.id;
                  return (
                    <div key={tile.id} className="flex flex-col items-center">
                      <button
                        type="button"
                        disabled={Boolean(creatingAction)}
                        onClick={() => handleTileAction(tile.id)}
                        className={`w-[60px] h-[60px] rounded-[16px] flex items-center justify-center transition-all duration-150 hover:-translate-y-0.5 active:scale-95 shadow-sm disabled:opacity-60 ${
                          isOrange
                            ? "bg-[#FF742E] hover:bg-[#F25F16]"
                            : "bg-[#0D6BDE] hover:bg-[#0B5CFF]"
                        }`}
                      >
                        {isLoading ? (
                          <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          TILE_ICONS[tile.id]
                        )}
                      </button>
                      <div className="mt-2 flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => handleTileAction(tile.id)}
                          className="text-[12px] font-medium text-[#222325] hover:text-[#0B5CFF]"
                        >
                          {tile.label}
                        </button>
                        {tile.id === "new" && (
                          <button
                            type="button"
                            onClick={() =>
                              handleInstantMeeting({ usePmi: true, sourceTile: "new" })
                            }
                            title="Start Personal Meeting Room (PMI)"
                            className="text-[#5E6670] hover:text-[#222325]"
                            aria-label="Use PMI"
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Meetings Header Bar when on Meetings rail */}
          {activeRail === "meetings" && (
            <section className="bg-white rounded-2xl border border-[#E5E8EE] p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-[20px] font-bold text-[#222325]">Meetings</h1>
                <p className="text-[13px] text-[#5E6670]">
                  Personal Meeting ID:{" "}
                  <span className="font-mono font-semibold text-[#0D6BDE]">
                    {user?.formatted_pmi || "842 519 3041"}
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    if (!user) return;
                    await navigator.clipboard.writeText(user.formatted_pmi);
                    pushToast(`Copied PMI (${user.formatted_pmi})`);
                  }}
                  className="h-9 px-3.5 rounded-[10px] border border-[#D4DAE3] text-[13px] font-medium text-[#222325] hover:bg-[#F4F6FA] inline-flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy PMI
                </button>
                <button
                  type="button"
                  onClick={() => handleInstantMeeting({ usePmi: true })}
                  className="h-9 px-4 rounded-[10px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[13px] font-semibold"
                >
                  Start PMI Room
                </button>
              </div>
            </section>
          )}

          {/* Live Meetings */}
          {liveMeetings.length > 0 && (
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-[16px] font-bold text-[#222325]">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Meetings ({liveMeetings.length})
              </h2>
              <div className="space-y-3">
                {liveMeetings.map((m) => (
                  <MeetingCard
                    key={m.id}
                    meeting={m}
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

          {/* Upcoming & Recent Meetings Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#0D6BDE]" />
                  <h2 className="text-[16px] font-bold text-[#222325]">
                    Upcoming Meetings
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setScheduleModalOpen(true)}
                  className="h-8 px-3 rounded-[8px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[12px] font-semibold"
                >
                  + Schedule
                </button>
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-28 rounded-2xl bg-white border border-[#E5E8EE] animate-pulse"
                    />
                  ))}
                </div>
              ) : upcomingMeetings.length === 0 ? (
                <div className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-8 text-center text-[13px] text-[#5E6670]">
                  No upcoming meetings scheduled.
                </div>
              ) : (
                <div className="space-y-3">
                  {upcomingMeetings.map((m) => (
                    <MeetingCard
                      key={m.id}
                      meeting={m}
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

            <section className="lg:col-span-5 space-y-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#5E6670]" />
                <h2 className="text-[16px] font-bold text-[#222325]">Recent Meetings</h2>
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-28 rounded-2xl bg-white border border-[#E5E8EE] animate-pulse"
                    />
                  ))}
                </div>
              ) : recentMeetings.length === 0 ? (
                <div className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-8 text-center text-[13px] text-[#5E6670]">
                  No recent meetings yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {recentMeetings.map((m) => (
                    <MeetingCard
                      key={m.id}
                      meeting={m}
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
        </div>
      </div>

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
    </WorkplaceShell>
  );
}
