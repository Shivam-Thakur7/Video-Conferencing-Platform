"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";
import { MeetingControlsBar } from "@/components/meeting/MeetingControlsBar";
import { MeetingTopBar } from "@/components/meeting/MeetingTopBar";
import { ParticipantTile } from "@/components/meeting/ParticipantTile";
import { PreJoinLobby } from "@/components/meeting/PreJoinLobby";
import {
  ChatDrawer,
  LeaveEndModal,
  ParticipantsDrawer,
} from "@/components/meeting/RoomDrawersAndModals";
import { ToastContainer, useToast } from "@/components/ui/Toast";
import { ZoomLogo } from "@/components/ui/ZoomLogo";
import { useMeetingRoom } from "@/hooks/useMeetingRoom";
import { api, formatZoomInvitation } from "@/lib/api";
import type { Meeting, Participant } from "@/types/zoom";

function MeetingRoomContent() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toasts, pushToast, dismiss } = useToast();

  const paramName = searchParams.get("name");
  const paramHost = searchParams.get("host") === "true";
  const paramAudioOff = searchParams.get("audio") === "off";
  const paramVideoOff = searchParams.get("video") === "off";
  const paramShare = searchParams.get("share") === "true";

  const [checking, setChecking] = useState(true);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [validatedMeeting, setValidatedMeeting] = useState<Meeting | null>(null);

  const [enteredRoom, setEnteredRoom] = useState(Boolean(paramName || paramHost));
  const [displayName, setDisplayName] = useState(
    paramName || (paramHost ? "Shivam Tiwari" : "")
  );
  const [initialMuted, setInitialMuted] = useState(paramAudioOff);
  const [initialVideoOn, setInitialVideoOn] = useState(!paramVideoOff);

  const [viewMode, setViewMode] = useState<"gallery" | "speaker">("gallery");
  const [activeDrawer, setActiveDrawer] = useState<"participants" | "chat" | null>(
    null
  );
  const [unreadChat, setUnreadChat] = useState(0);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setChecking(true);
    api
      .validateMeeting(id)
      .then((res) => {
        if (!active) return;
        if (!res.valid || !res.meeting) {
          setLookupError(res.reason || "Invalid meeting ID. Please check and try again.");
          setValidatedMeeting(res.meeting || null);
        } else {
          setValidatedMeeting(res.meeting);
          setLookupError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setLookupError(
            err instanceof Error ? err.message : "Unable to load meeting room."
          );
        }
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const room = useMeetingRoom({
    meetingNumber: validatedMeeting?.meeting_number || id,
    displayName,
    isHost: paramHost,
    initialMuted,
    initialVideoOn,
    autoShareScreen: paramShare,
    enabled: Boolean(enteredRoom && validatedMeeting && !lookupError),
    onNotice: pushToast,
  });

  // Track unread chat messages when drawer is closed
  useEffect(() => {
    if (activeDrawer === "chat") {
      setUnreadChat(0);
    }
  }, [activeDrawer]);

  const prevMsgCountRef = React.useRef(0);
  useEffect(() => {
    if (room.messages.length > prevMsgCountRef.current && activeDrawer !== "chat") {
      setUnreadChat((c) => c + (room.messages.length - prevMsgCountRef.current));
    }
    prevMsgCountRef.current = room.messages.length;
  }, [room.messages.length, activeDrawer]);

  const allTiles = useMemo(() => {
    const list: Participant[] = room.participants.length
      ? room.participants
      : room.selfParticipant
      ? [room.selfParticipant]
      : [];

    // Ensure local participant reflects immediate optimistic toggles
    return list.map((p) =>
      p.id === room.selfParticipant?.id
        ? {
            ...p,
            is_muted: room.isMuted,
            is_video_on: room.isVideoOn,
            is_hand_raised: room.isHandRaised,
            is_screen_sharing: room.isScreenSharing,
          }
        : p
    );
  }, [
    room.participants,
    room.selfParticipant,
    room.isMuted,
    room.isVideoOn,
    room.isHandRaised,
    room.isScreenSharing,
  ]);

  const screenSharer = useMemo(
    () => allTiles.find((p) => p.is_screen_sharing) || null,
    [allTiles]
  );

  if (checking) {
    return (
      <div className="min-h-screen bg-[#141517] text-white flex flex-col items-center justify-center gap-4">
        <ZoomLogo tone="light" showWorkplace />
        <div className="flex items-center gap-2.5 text-[14px] text-zinc-300">
          <span className="w-4 h-4 border-2 border-white/25 border-t-[#0B5CFF] rounded-full animate-spin" />
          Connecting to Zoom Meeting...
        </div>
      </div>
    );
  }

  if (lookupError || room.roomEndedReason) {
    const endedMeeting = validatedMeeting?.status === "ended" ? validatedMeeting : null;
    return (
      <div className="min-h-screen bg-[#ECEEF2] flex flex-col items-center justify-center p-4">
        <div className="mb-6">
          <ZoomLogo tone="blue" showWorkplace />
        </div>
        <div className="max-w-md w-full bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,5,61,0.14)] border border-[#E2E6EC] p-7 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h1 className="text-[20px] font-bold text-[#222325]">
            {room.roomEndedReason ? "Meeting Session Ended" : "Unable to Join Meeting"}
          </h1>
          <p className="text-[14px] text-[#5E6670]">
            {room.roomEndedReason || lookupError}
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2 justify-center">
            <button
              type="button"
              onClick={() => router.push("/workspace")}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-[12px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[14px] font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Workplace
            </button>
            {endedMeeting && !room.roomEndedReason && (
              <button
                type="button"
                onClick={async () => {
                  await api.startMeeting(endedMeeting.meeting_number);
                  window.location.href = `/meeting/${endedMeeting.meeting_number}?host=true&name=Shivam%20Tiwari`;
                }}
                className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-[12px] bg-[#E6F0FF] text-[#00053D] text-[14px] font-semibold"
              >
                <RotateCcw className="w-4 h-4" />
                Restart as Host
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!enteredRoom && validatedMeeting) {
    return (
      <PreJoinLobby
        meeting={validatedMeeting}
        onBack={() => router.push("/workspace")}
        onJoin={({ displayName: name, isMuted: m, isVideoOn: v }) => {
          setDisplayName(name);
          setInitialMuted(m);
          setInitialVideoOn(v);
          setEnteredRoom(true);
        }}
      />
    );
  }

  const gridColsClass =
    allTiles.length <= 1
      ? "grid-cols-1 max-w-4xl mx-auto"
      : allTiles.length === 2
      ? "grid-cols-1 md:grid-cols-2"
      : allTiles.length <= 4
      ? "grid-cols-1 sm:grid-cols-2"
      : "grid-cols-2 lg:grid-cols-3";

  const featuredSpeaker = screenSharer || allTiles[0] || null;
  const thumbnailPeers = featuredSpeaker
    ? allTiles.filter((p) => p.id !== featuredSpeaker.id)
    : [];

  return (
    <div className="h-screen flex flex-col bg-[#141517] overflow-hidden select-none">
      {room.meeting && (
        <MeetingTopBar
          meeting={room.meeting}
          viewMode={viewMode}
          onToggleView={setViewMode}
          onCopyInvite={async () => {
            if (!room.meeting) return;
            await navigator.clipboard.writeText(formatZoomInvitation(room.meeting));
            pushToast("Meeting invitation copied to clipboard", "info");
          }}
        />
      )}

      {/* Main Stage + Optional Right Drawer */}
      <div className="flex-1 flex min-h-0 relative overflow-hidden">
        <main className="flex-1 p-3 sm:p-4 flex flex-col min-w-0 relative overflow-hidden">
          {/* Floating Reactions Layer */}
          <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
            {room.reactions.map((r) => (
              <div
                key={r.id}
                style={{ left: `${r.leftPercent}%` }}
                className="absolute bottom-8 flex flex-col items-center animate-float-reaction"
              >
                <span className="text-[34px] drop-shadow-lg">{r.emoji}</span>
                <span className="px-2 py-0.5 rounded-full bg-black/65 text-white text-[10px] font-medium">
                  {r.senderName}
                </span>
              </div>
            ))}
          </div>

          {room.joining && allTiles.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-zinc-400 text-[14px]">
              Entering meeting room...
            </div>
          ) : (viewMode === "speaker" || screenSharer) && featuredSpeaker ? (
            <div className="flex-1 flex flex-col gap-3 min-h-0">
              <div className="flex-1 min-h-0">
                <ParticipantTile
                  participant={featuredSpeaker}
                  stream={
                    featuredSpeaker.id === room.selfParticipant?.id
                      ? room.localStream
                      : room.remoteStreams[featuredSpeaker.id] || null
                  }
                  isLocal={featuredSpeaker.id === room.selfParticipant?.id}
                  isSpeaking={!featuredSpeaker.is_muted}
                />
              </div>
              {thumbnailPeers.length > 0 && (
                <div className="h-32 flex gap-3 overflow-x-auto pb-1 shrink-0">
                  {thumbnailPeers.map((peer) => (
                    <div key={peer.id} className="w-52 shrink-0">
                      <ParticipantTile
                        participant={peer}
                        stream={
                          peer.id === room.selfParticipant?.id
                            ? room.localStream
                            : room.remoteStreams[peer.id] || null
                        }
                        isLocal={peer.id === room.selfParticipant?.id}
                        compact
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className={`flex-1 grid gap-3 min-h-0 w-full ${gridColsClass}`}>
              {allTiles.map((peer) => (
                <ParticipantTile
                  key={peer.id}
                  participant={peer}
                  stream={
                    peer.id === room.selfParticipant?.id
                      ? room.localStream
                      : room.remoteStreams[peer.id] || null
                  }
                  isLocal={peer.id === room.selfParticipant?.id}
                  isSpeaking={!peer.is_muted}
                />
              ))}
            </div>
          )}
        </main>

        {activeDrawer === "participants" && (
          <ParticipantsDrawer
            participants={allTiles}
            selfId={room.selfParticipant?.id}
            isHost={paramHost || room.selfParticipant?.role === "host"}
            onClose={() => setActiveDrawer(null)}
            onMuteParticipant={room.muteParticipant}
            onRemoveParticipant={room.removeParticipant}
            onMuteAll={room.muteAll}
            onCopyInvite={async () => {
              if (!room.meeting) return;
              await navigator.clipboard.writeText(formatZoomInvitation(room.meeting));
              pushToast("Invite link copied", "info");
            }}
          />
        )}

        {activeDrawer === "chat" && (
          <ChatDrawer
            messages={room.messages}
            onSend={room.sendChatMessage}
            onClose={() => setActiveDrawer(null)}
          />
        )}
      </div>

      <MeetingControlsBar
        isMuted={room.isMuted}
        isVideoOn={room.isVideoOn}
        isHandRaised={room.isHandRaised}
        isScreenSharing={room.isScreenSharing}
        isHost={paramHost || room.selfParticipant?.role === "host"}
        participantCount={allTiles.length}
        unreadChatCount={unreadChat}
        activeDrawer={activeDrawer}
        onToggleMute={room.toggleMute}
        onToggleVideo={room.toggleVideo}
        onToggleHand={room.toggleHand}
        onToggleScreenShare={room.toggleScreenShare}
        onToggleDrawer={(drawer) =>
          setActiveDrawer((curr) => (curr === drawer ? null : drawer))
        }
        onSendReaction={room.sendReaction}
        onCopyInvite={async () => {
          if (!room.meeting) return;
          await navigator.clipboard.writeText(formatZoomInvitation(room.meeting));
          pushToast("Meeting invitation copied", "info");
        }}
        onMuteAll={room.muteAll}
        onLeaveOrEnd={() => setLeaveModalOpen(true)}
      />

      <LeaveEndModal
        open={leaveModalOpen}
        isHost={paramHost || room.selfParticipant?.role === "host"}
        onClose={() => setLeaveModalOpen(false)}
        onLeave={async () => {
          await room.leaveMeeting();
          router.push("/workspace");
        }}
        onEndAll={async () => {
          await room.endMeetingForAll();
          router.push("/workspace");
        }}
      />

      <ToastContainer toasts={toasts} onDismiss={dismiss} position="top-center" />
    </div>
  );
}

export default function MeetingRoomPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#141517] text-white flex items-center justify-center text-[14px]">
          Loading Zoom Meeting Room...
        </div>
      }
    >
      <MeetingRoomContent />
    </Suspense>
  );
}
