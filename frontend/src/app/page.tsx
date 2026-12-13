"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { JoinModal } from "@/components/dashboard/JoinModal";
import { ScheduleModal } from "@/components/dashboard/ScheduleModal";
import { InvitePreviewModal } from "@/components/dashboard/SettingsAndInviteModals";
import {
  AnalystReportsSection,
  PlatformRatingsSection,
  PlatformTabsSection,
  TrustedLogosStrip,
} from "@/components/landing/AnalystAndPlatformSections";
import { ZoomVirtualAgent } from "@/components/ui/ZoomVirtualAgent";
import { HeroCarouselSection } from "@/components/landing/HeroCarouselSection";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { MyNotesSpotlightSection } from "@/components/landing/MyNotesSpotlightSection";
import {
  CustomerStoriesSection,
  LandingFooter,
  NewsBentoAndCtaSection,
} from "@/components/landing/StoriesBentoFooterSections";
import { ToastContainer, useToast } from "@/components/ui/Toast";
import type { MeetActionId } from "@/config/zoomData";
import { api } from "@/lib/api";
import type { Meeting, User } from "@/types/zoom";

export default function ZoomLandingPage() {
  const router = useRouter();
  const { toasts, pushToast, dismiss } = useToast();

  const [user, setUser] = useState<User | null>(null);
  const [joinOpen, setJoinOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [previewMeeting, setPreviewMeeting] = useState<Meeting | null>(null);

  useEffect(() => {
    api
      .getDashboard()
      .then((d) => setUser(d.user))
      .catch(() => {});
  }, []);

  const handleInstantHost = async (usePmi = false) => {
    try {
      const hostName = user?.display_name || "Shivam Thakur";
      const created = await api.createMeeting({
        topic: usePmi
          ? `${hostName}'s Personal Meeting Room`
          : `${hostName}'s Instant Meeting`,
        meeting_type: 1,
        duration_minutes: 45,
        use_pmi: usePmi,
      });
      const qs = new URLSearchParams({ host: "true", name: hostName });
      router.push(`/meeting/${created.meeting_number}?${qs.toString()}`);
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Could not start instant meeting",
        "error"
      );
    }
  };

  const handleMeetAction = (action: MeetActionId) => {
    if (action === "join") router.push("/join");
    else if (action === "schedule") router.push("/meeting/schedule");
    else if (action === "host") handleInstantHost(false);
    else if (action === "pmi") handleInstantHost(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <LandingNavbar
        user={user}
        onMeetAction={handleMeetAction}
        onOpenWorkplace={() => router.push("/workspace")}
      />

      <main className="flex-1">
        <HeroCarouselSection
          onStartMeeting={() => handleInstantHost(false)}
          onJoinMeeting={() => setJoinOpen(true)}
        />

        <TrustedLogosStrip />

        <MyNotesSpotlightSection />

        <AnalystReportsSection />

        <PlatformTabsSection />

        <PlatformRatingsSection />

        <CustomerStoriesSection />

        <NewsBentoAndCtaSection onGetStarted={() => router.push("/workspace")} />
      </main>

      <LandingFooter />
      <ZoomVirtualAgent />

      {/* Direct Meet Modals from zoom.com Landing */}
      <JoinModal
        open={joinOpen}
        onClose={() => setJoinOpen(false)}
        defaultDisplayName={user?.display_name || "Shivam Thakur"}
        onJoinedRedirect={({ meetingNumber, displayName, muteAudio, videoOff }) => {
          setJoinOpen(false);
          const qs = new URLSearchParams({
            name: displayName,
            audio: muteAudio ? "off" : "on",
            video: videoOff ? "off" : "on",
          });
          router.push(`/meeting/${meetingNumber}?${qs.toString()}`);
        }}
      />

      <ScheduleModal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        defaultHostName={user?.display_name || "Shivam Thakur"}
        defaultPmiFormatted={user?.formatted_pmi || "842 519 3041"}
        onScheduled={(created) => {
          setPreviewMeeting(created);
          pushToast(`Scheduled "${created.topic}" — saved to Workplace`);
        }}
      />

      <InvitePreviewModal
        meeting={previewMeeting}
        onClose={() => setPreviewMeeting(null)}
        onStart={async (meeting) => {
          await api.startMeeting(meeting.meeting_number).catch(() => {});
          const qs = new URLSearchParams({
            host: "true",
            name: user?.display_name || "Shivam Thakur",
          });
          router.push(`/meeting/${meeting.meeting_number}?${qs.toString()}`);
        }}
      />

      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
