"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { JoinModal } from "@/components/dashboard/JoinModal";
import { QualityFeedbackModal } from "@/components/dashboard/QualityFeedbackModal";
import { ScheduleModal } from "@/components/dashboard/ScheduleModal";
import {
  InvitePreviewModal,
  SettingsModal,
} from "@/components/dashboard/SettingsAndInviteModals";
import { ToastContainer, useToast } from "@/components/ui/Toast";
import { WorkplaceChatView } from "@/components/workplace/WorkplaceChatView";
import { WorkplaceContactsView } from "@/components/workplace/WorkplaceContactsView";
import { WorkplaceHomeView } from "@/components/workplace/WorkplaceHomeView";
import { WorkplaceMeetingsView } from "@/components/workplace/WorkplaceMeetingsView";
import { WorkplaceResourcesView } from "@/components/workplace/WorkplaceResourcesView";
import {
  WorkplaceShell,
  type WorkplaceRailId,
  type WorkplaceSubViewId,
} from "@/components/workplace/WorkplaceShell";
import { api, formatZoomInvitation } from "@/lib/api";
import type { DashboardData, Meeting, User } from "@/types/zoom";

function WorkplaceDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toasts, pushToast, dismiss } = useToast();

  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeRail, setActiveRail] = useState<WorkplaceRailId>("home");
  const [activeSubView, setActiveSubView] = useState<WorkplaceSubViewId | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [creatingAction, setCreatingAction] = useState<string | null>(null);
  const [now, setNow] = useState<Date | null>(null);

  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [previewMeeting, setPreviewMeeting] = useState<Meeting | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (searchParams.get("ended") === "1") {
      setFeedbackOpen(true);
      router.replace("/workspace", { scroll: false });
    }
  }, [searchParams, router]);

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
  }) => {
    setCreatingAction("new");
    try {
      const hostName = user?.display_name || "Shivam Thakur";
      const created = await api.createMeeting({
        topic: options?.usePmi
          ? `${hostName}'s Personal Meeting Room`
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
        name: user?.display_name || "Shivam Thakur",
      });
      router.push(`/meeting/${meeting.meeting_number}?${qs.toString()}`);
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Unable to start meeting",
        "error"
      );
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
      pushToast(
        err instanceof Error ? err.message : "Failed to delete meeting",
        "error"
      );
    }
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
    <WorkplaceShell
      user={user}
      activeRail={activeRail}
      onSelectRail={(railId) => {
        setActiveSubView(null);
        setActiveRail(railId);
      }}
      onOpenSubView={(subView) => {
        setActiveRail("home");
        setActiveSubView(subView);
      }}
      onOpenSettings={() => setSettingsModalOpen(true)}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {loading ? (
        <div className="h-full flex items-center justify-center text-[13.5px] text-[#5E6670]">
          Loading Zoom Workplace...
        </div>
      ) : activeSubView ? (
        <WorkplaceResourcesView
          view={activeSubView}
          recentMeetings={recentMeetings}
          onBackHome={() => setActiveSubView(null)}
          onStartMeeting={handleStartOrJoinMeeting}
        />
      ) : activeRail === "chat" ? (
        <WorkplaceChatView />
      ) : activeRail === "meetings" ? (
        <WorkplaceMeetingsView
          user={user}
          upcomingMeetings={[...liveMeetings, ...upcomingMeetings]}
          recentMeetings={recentMeetings}
          onRefresh={loadDashboard}
          onStartPmi={() => handleInstantMeeting({ usePmi: true })}
          onStartMeeting={handleStartOrJoinMeeting}
          onDeleteMeeting={handleDeleteMeeting}
          onScheduleNew={() => setScheduleModalOpen(true)}
        />
      ) : activeRail === "contacts" ? (
        <WorkplaceContactsView
          onStartDirectMeet={() => handleInstantMeeting({ usePmi: false })}
          onOpenChat={() => setActiveRail("chat")}
        />
      ) : (
        <WorkplaceHomeView
          user={user}
          now={now}
          liveMeetings={liveMeetings}
          upcomingMeetings={upcomingMeetings}
          recentMeetings={recentMeetings}
          creatingAction={creatingAction}
          onStartInstant={(usePmi) => handleInstantMeeting({ usePmi })}
          onOpenJoin={() => setJoinModalOpen(true)}
          onOpenSchedule={() => setScheduleModalOpen(true)}
          onOpenSubView={(v) => setActiveSubView(v)}
          onOpenMeetingsTab={() => setActiveRail("meetings")}
          onStartOrJoin={handleStartOrJoinMeeting}
          onCopyInvite={handleCopyInvite}
          onShowInvite={setPreviewMeeting}
          onDeleteMeeting={handleDeleteMeeting}
        />
      )}

      {/* Modals */}
      <QualityFeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        onSubmitted={(rating) =>
          pushToast(
            rating === "great"
              ? "Thank you for your feedback!"
              : "Thanks — your quality report helps us improve Zoom."
          )
        }
      />

      <JoinModal
        open={joinModalOpen}
        onClose={() => setJoinModalOpen(false)}
        defaultDisplayName={user?.display_name || "Shivam Thakur"}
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
        defaultHostName={user?.display_name || "Shivam Thakur"}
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
        onUserUpdated={(updatedUser: User) => {
          setDashboard((prev) =>
            prev ? { ...prev, user: updatedUser } : prev
          );
          pushToast("Saved Zoom Workplace settings");
        }}
      />

      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </WorkplaceShell>
  );
}

export default function WorkplaceDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F7FA] flex items-center justify-center text-[13.5px] text-[#5E6670]">
          Loading Zoom Workplace...
        </div>
      }
    >
      <WorkplaceDashboardContent />
    </Suspense>
  );
}
