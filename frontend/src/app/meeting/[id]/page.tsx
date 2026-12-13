"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, ArrowLeft, RotateCcw, Video } from "lucide-react";
import { MeetingControlsBar } from "@/components/meeting/MeetingControlsBar";
import { MeetingTopBar } from "@/components/meeting/MeetingTopBar";
import { ParticipantTile } from "@/components/meeting/ParticipantTile";
import { PreJoinLobby } from "@/components/meeting/PreJoinLobby";
import {
  ChatDrawer,
  HostToolsDrawer,
  LeaveEndModal,
  ParticipantsDrawer,
} from "@/components/meeting/RoomDrawersAndModals";
import { ToastContainer, useToast } from "@/components/ui/Toast";
import { ZoomLogo } from "@/components/ui/ZoomLogo";
import { WorkplaceShell } from "@/components/workplace/WorkplaceShell";
import { useMeetingRoom } from "@/hooks/useMeetingRoom";
import { api, formatZoomInvitation } from "@/lib/api";
import type { Meeting, Participant, User } from "@/types/zoom";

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
  const hasExplicitMediaParams =
    searchParams.has("audio") || searchParams.has("video") || paramShare;

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [validatedMeeting, setValidatedMeeting] = useState<Meeting | null>(null);

  const [enteredRoom, setEnteredRoom] = useState(Boolean(paramName || paramHost));
  const [mediaPromptDone, setMediaPromptDone] = useState(hasExplicitMediaParams);
  const [skipMediaAcquire, setSkipMediaAcquire] = useState(
    paramAudioOff && paramVideoOff
  );
  const [showNotesTip, setShowNotesTip] = useState(true);
  const [displayName, setDisplayName] = useState(
    paramName || (paramHost ? "Shivam Thakur" : "")
  );
  const [initialMuted, setInitialMuted] = useState(paramAudioOff);
  const [initialVideoOn, setInitialVideoOn] = useState(!paramVideoOff);

  const [viewMode, setViewMode] = useState<"gallery" | "speaker">("gallery");
  const [activeDrawer, setActiveDrawer] = useState<
    "participants" | "chat" | "host_tools" | null
  >(null);
  const [unreadChat, setUnreadChat] = useState(0);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);

  useEffect(() => {
    api
      .getDashboard()
      .then((d) => setCurrentUser(d.user))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setChecking(true);
    api
      .validateMeeting(decodeURIComponent(id))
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
    skipMedia: skipMediaAcquire,
    autoShareScreen: paramShare,
    enabled: Boolean(
      enteredRoom && mediaPromptDone && validatedMeeting && !lookupError
    ),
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
      <div className="min-h-screen bg-[#222222] text-white flex flex-col items-center justify-center gap-4">
        <span className="w-11 h-11 border-[3px] border-white/25 border-t-[#5B9BFF] rounded-full animate-spin" />
        <p className="text-[16px] font-medium text-[#F1F1F1]">Joining Meeting...</p>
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
                  window.location.href = `/meeting/${endedMeeting.meeting_number}?host=true&name=Shivam%20Thakur`;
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
        initialDisplayName={searchParams.get("prefill") || ""}
        onBack={() => router.push("/workspace")}
        onJoin={({ displayName: name, isMuted: m, isVideoOn: v }) => {
          setDisplayName(name);
          setInitialMuted(m);
          setInitialVideoOn(v);
          setSkipMediaAcquire(m && !v);
          setMediaPromptDone(true);
          setEnteredRoom(true);
        }}
      />
    );
  }

  if (enteredRoom && !mediaPromptDone && validatedMeeting) {
    return (
      <WorkplaceShell
        user={currentUser}
        activeRail="meetings"
        inMeeting
        onSelectRail={(railId) => {
          if (railId === "home" || railId === "meetings") {
            router.push("/workspace");
          }
        }}
      >
        <div className="relative h-full bg-[#0C0C0C] flex items-center justify-center p-4 overflow-hidden select-none">
          {/* Top-right Introducing My Notes callout (matches Image 2) */}
          {showNotesTip && (
            <div className="hidden sm:block absolute top-2 right-5 z-20 w-[300px] rounded-[10px] bg-[#1F1F21] border border-white/15 p-4 text-left shadow-2xl">
              <div className="text-[13px] font-semibold text-[#E2E4E9] leading-snug">
                Introducing My Notes — and a new home for Zoom AI
              </div>
              <p className="mt-1.5 text-[12px] text-[#9EA4AE] leading-relaxed">
                All your AI features are in the top right, with clearer indicators when transcription is on.
              </p>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowNotesTip(false)}
                  className="h-7 px-3 rounded-[6px] bg-[#0E72ED] hover:bg-[#0B5CFF] text-white text-[12px] font-semibold"
                >
                  Got it
                </button>
              </div>
            </div>
          )}

          {/* Centered Media Permission Prompt Modal (matches Image 2) */}
          <div className="w-full max-w-[460px] rounded-[14px] bg-[#222222] border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.65)] px-7 py-7 text-center">
            <div className="w-[152px] h-[126px] mx-auto rounded-[12px] bg-[#F4F6FA] relative overflow-hidden flex items-center justify-center">
              <svg viewBox="0 0 152 126" className="w-full h-full" aria-hidden="true">
                <rect x="0" y="0" width="152" height="126" rx="12" fill="#F4F6FA" />
                <rect x="18" y="34" width="38" height="28" rx="7" fill="#5D9DF5" />
                <path d="M30 43h10v10H30zm11 2 5-3v12l-5-3z" fill="#ffffff" />
                <circle cx="67" cy="27" r="11" fill="#185AE6" />
                <rect x="64" y="21" width="6" height="9" rx="3" fill="#ffffff" />
                <rect x="85" y="14" width="56" height="36" rx="4" fill="#1C2331" />
                <rect x="89" y="18" width="15" height="9" rx="1.5" fill="#F09A6A" />
                <rect x="106" y="18" width="15" height="9" rx="1.5" fill="#639CF8" />
                <rect x="123" y="18" width="14" height="9" rx="1.5" fill="#92D09E" />
                <rect x="89" y="29" width="15" height="9" rx="1.5" fill="#B593E8" />
                <rect x="106" y="29" width="15" height="9" rx="1.5" fill="#F5C36A" />
                <rect x="123" y="29" width="14" height="9" rx="1.5" fill="#5DBCB6" />
                <rect x="34" y="84" width="84" height="3" rx="1.5" fill="#475569" />
                <path d="M48 87l-4 32M104 87l4 32" stroke="#94A3B8" strokeWidth="2.5" />
                <circle cx="71" cy="54" r="7" fill="#D9986A" />
                <path d="M62 66c0-4 18-4 18 0l4 20H58z" fill="#1F2937" />
                <rect x="82" y="70" width="22" height="14" rx="2" fill="#CBD5E1" />
              </svg>
            </div>

            <h2 className="mt-5 text-[17px] font-bold text-white">
              Do you want people to see you in the meeting?
            </h2>
            <p className="mt-1.5 text-[13px] text-[#A4AAB4]">
              You can still turn off your microphone and camera anytime in the meeting
            </p>

            <div className="mt-5 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setInitialMuted(false);
                  setInitialVideoOn(true);
                  setSkipMediaAcquire(false);
                  setMediaPromptDone(true);
                }}
                className="inline-flex items-center justify-center gap-2 h-[38px] px-5 rounded-[10px] bg-[#0E72ED] hover:bg-[#0B5CFF] text-white text-[13px] font-semibold transition-colors"
              >
                <Video className="w-4 h-4" />
                Use microphone and camera
              </button>
              <button
                type="button"
                onClick={() => {
                  setInitialMuted(true);
                  setInitialVideoOn(false);
                  setSkipMediaAcquire(true);
                  setMediaPromptDone(true);
                }}
                className="text-[13px] font-medium text-[#4E9BFF] hover:underline"
              >
                Continue without microphone and camera
              </button>
            </div>
          </div>

          {/* Bottom-left participant badge (matches Image 2) */}
          <div className="absolute left-3 bottom-2 px-2 py-0.5 rounded bg-black/75 text-[11px] font-medium text-zinc-200 uppercase">
            {displayName || "Shivam Thakur"}
          </div>
        </div>
      </WorkplaceShell>
    );
  }

  const gridColsClass =
    allTiles.length <= 1
      ? "grid-cols-1 max-w-[1120px] mx-auto"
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
    <WorkplaceShell
      user={currentUser}
      activeRail="meetings"
      inMeeting
      onSelectRail={(railId) => {
        if (railId === "chat") {
          setActiveDrawer((d) => (d === "chat" ? null : "chat"));
        } else if (railId === "contacts") {
          setActiveDrawer((d) => (d === "participants" ? null : "participants"));
        } else if (railId === "more") {
          if (paramHost || room.selfParticipant?.role === "host") {
            setActiveDrawer((d) => (d === "host_tools" ? null : "host_tools"));
          }
        } else {
          setLeaveModalOpen(true);
        }
      }}
      onOpenSettings={() => {
        if (paramHost || room.selfParticipant?.role === "host") {
          setActiveDrawer((d) => (d === "host_tools" ? null : "host_tools"));
        }
      }}
    >
      <div className="h-full flex flex-col bg-black rounded-tl-[12px] overflow-hidden select-none">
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
        <main
          className={`flex-1 flex flex-col min-w-0 relative overflow-hidden ${
            allTiles.length <= 1 ? "px-2 sm:px-14" : "p-3 sm:p-4"
          }`}
        >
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
                  isSpeaking={allTiles.length > 1 && !peer.is_muted}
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
            meetingTitle={
              room.meeting?.topic || validatedMeeting?.topic || "Zoom Meeting"
            }
            messages={room.messages}
            chatAllowed={
              paramHost ||
              room.selfParticipant?.role === "host" ||
              room.hostControls.allow_chat
            }
            onSend={room.sendChatMessage}
            onClose={() => setActiveDrawer(null)}
          />
        )}

        {activeDrawer === "host_tools" && (
          <HostToolsDrawer
            controls={room.hostControls}
            onUpdateControls={room.updateHostControls}
            onClose={() => setActiveDrawer(null)}
            onMuteAll={room.muteAll}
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
        onLeaveOrEnd={() => setLeaveModalOpen(true)}
      />

      <LeaveEndModal
        open={leaveModalOpen}
        isHost={paramHost || room.selfParticipant?.role === "host"}
        onClose={() => setLeaveModalOpen(false)}
        onLeave={async () => {
          await room.leaveMeeting();
          router.push("/workspace?ended=1");
        }}
        onEndAll={async () => {
          await room.endMeetingForAll();
          router.push("/workspace?ended=1");
        }}
      />

      <ToastContainer toasts={toasts} onDismiss={dismiss} position="top-center" />
    </div>
    </WorkplaceShell>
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
