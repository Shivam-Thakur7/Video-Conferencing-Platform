"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronUp,
  Coffee,
  FastForward,
  Hand,
  Heart,
  LayoutGrid,
  MessageSquare,
  Mic,
  MicOff,
  MonitorUp,
  MoreHorizontal,
  OctagonX,
  PenTool,
  Rewind,
  Settings,
  Shield,
  Users,
  Video,
  VideoOff,
  XCircle,
} from "lucide-react";
import { MEETING_REACTIONS } from "@/config/zoomData";

interface MeetingControlsBarProps {
  isMuted: boolean;
  isVideoOn: boolean;
  isHandRaised: boolean;
  isScreenSharing: boolean;
  isHost: boolean;
  participantCount: number;
  unreadChatCount: number;
  activeDrawer: "participants" | "chat" | "host_tools" | null;
  onToggleMute: () => void;
  onToggleVideo: () => void;
  onToggleHand: () => void;
  onToggleScreenShare: () => void;
  onToggleDrawer: (drawer: "participants" | "chat" | "host_tools") => void;
  onSendReaction: (emoji: string) => void;
  onCopyInvite: () => void;
  onLeaveOrEnd: () => void;
}

export function MeetingControlsBar({
  isMuted,
  isVideoOn,
  isHandRaised,
  isScreenSharing,
  isHost,
  participantCount,
  unreadChatCount,
  activeDrawer,
  onToggleMute,
  onToggleVideo,
  onToggleHand,
  onToggleScreenShare,
  onToggleDrawer,
  onSendReaction,
  onCopyInvite,
  onLeaveOrEnd,
}: MeetingControlsBarProps) {
  const [openPopover, setOpenPopover] = useState<
    "audio" | "video" | "share" | "react" | "more" | null
  >(null);
  const [mirrorVideo, setMirrorVideo] = useState(true);
  const [stopIncomingVideo, setStopIncomingVideo] = useState(false);
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (footerRef.current && !footerRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenPopover(null);
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <footer
      ref={footerRef}
      className="h-[58px] bg-black px-3 sm:px-5 flex items-center justify-between gap-2 shrink-0 z-30 relative"
    >
      {/* Left: Unmute ^ and Video ^ (matches Image 3: red slash icon ONLY, white label) */}
      <div className="flex items-center gap-1 sm:gap-2">
        <div className="relative flex items-center">
          <ControlBtn
            onClick={() => {
              setOpenPopover(null);
              onToggleMute();
            }}
            danger={isMuted}
            icon={
              isMuted ? (
                <MicOff className="w-[18px] h-[18px]" />
              ) : (
                <Mic className="w-[18px] h-[18px]" />
              )
            }
            label={isMuted ? "Unmute" : "Mute"}
          />
          <button
            type="button"
            aria-label="Audio settings"
            onClick={() =>
              setOpenPopover((p) => (p === "audio" ? null : "audio"))
            }
            className="hidden sm:flex h-10 px-1 -ml-1 rounded-[6px] text-zinc-400 hover:text-white hover:bg-white/10 items-center"
          >
            <ChevronUp className="w-3 h-3" />
          </button>
          {openPopover === "audio" && (
            <div className="absolute bottom-14 left-0 w-[236px] bg-[#1E1F22] border border-white/10 rounded-[12px] shadow-2xl p-2 text-[12px] text-zinc-200 z-50 animate-dropdown-fade space-y-1">
              <div className="px-2.5 py-1 text-[11px] font-semibold text-zinc-400">
                Select a Microphone
              </div>
              <div className="px-2.5 py-1.5 rounded-lg bg-white/10 flex items-center justify-between">
                <span>Same as System</span>
                <Check className="w-3.5 h-3.5 text-[#4EA1FF]" />
              </div>
              <div className="h-px bg-white/10 my-1" />
              <div className="px-2.5 py-1 text-[11px] font-semibold text-zinc-400">
                Select a Speaker
              </div>
              <div className="px-2.5 py-1.5 rounded-lg bg-white/10 flex items-center justify-between">
                <span>Same as System</span>
                <Check className="w-3.5 h-3.5 text-[#4EA1FF]" />
              </div>
              <div className="h-px bg-white/10 my-1" />
              <button
                type="button"
                onClick={() => {
                  onToggleMute();
                  setOpenPopover(null);
                }}
                className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/10"
              >
                {isMuted ? "Unmute Audio" : "Mute Audio"}
              </button>
            </div>
          )}
        </div>

        <div className="relative flex items-center">
          <ControlBtn
            onClick={() => {
              setOpenPopover(null);
              onToggleVideo();
            }}
            danger={!isVideoOn}
            icon={
              isVideoOn ? (
                <Video className="w-[18px] h-[18px]" />
              ) : (
                <VideoOff className="w-[18px] h-[18px]" />
              )
            }
            label="Video"
          />
          <button
            type="button"
            aria-label="Video settings"
            onClick={() =>
              setOpenPopover((p) => (p === "video" ? null : "video"))
            }
            className="hidden sm:flex h-10 px-1 -ml-1 rounded-[6px] text-zinc-400 hover:text-white hover:bg-white/10 items-center"
          >
            <ChevronUp className="w-3 h-3" />
          </button>
          {openPopover === "video" && (
            <div className="absolute bottom-14 left-0 w-[224px] bg-[#1E1F22] border border-white/10 rounded-[12px] shadow-2xl p-2 text-[12px] text-zinc-200 z-50 animate-dropdown-fade space-y-1">
              <div className="px-2.5 py-1 text-[11px] font-semibold text-zinc-400">
                Select a Camera
              </div>
              <div className="px-2.5 py-1.5 rounded-lg bg-white/10 flex items-center justify-between">
                <span>Integrated Camera</span>
                <Check className="w-3.5 h-3.5 text-[#4EA1FF]" />
              </div>
              <div className="h-px bg-white/10 my-1" />
              <button
                type="button"
                onClick={() => setMirrorVideo((v) => !v)}
                className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/10 flex items-center justify-between"
              >
                <span>Mirror my video</span>
                {mirrorVideo && <Check className="w-3.5 h-3.5 text-[#4EA1FF]" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleVideo();
                  setOpenPopover(null);
                }}
                className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/10"
              >
                {isVideoOn ? "Stop Video" : "Start Video"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Center: Participants ^, Chat ^, React (Heart), Share ^, Host tools, More (...) */}
      <div className="flex items-center gap-1 sm:gap-2">
        <ControlBtn
          onClick={() => {
            setOpenPopover(null);
            onToggleDrawer("participants");
          }}
          active={activeDrawer === "participants"}
          hasChevron
          icon={<Users className="w-[18px] h-[18px]" />}
          label="Participants"
          badge={participantCount}
        />

        <ControlBtn
          onClick={() => {
            setOpenPopover(null);
            onToggleDrawer("chat");
          }}
          active={activeDrawer === "chat"}
          hasChevron
          icon={<MessageSquare className="w-[18px] h-[18px]" />}
          label="Chat"
          badge={unreadChatCount > 0 ? unreadChatCount : undefined}
          badgeTone="blue"
        />

        {/* React Popover matching Image 6 */}
        <div className="relative hidden sm:block">
          <ControlBtn
            onClick={() => setOpenPopover((p) => (p === "react" ? null : "react"))}
            active={openPopover === "react" || isHandRaised}
            icon={<Heart className="w-[18px] h-[18px]" />}
            label="React"
          />

          {openPopover === "react" && (
            <div className="absolute bottom-14 left-1/2 -translate-x-1/2 w-[276px] bg-[#1E1F22] border border-white/10 rounded-[12px] shadow-2xl p-3 space-y-2.5 z-50 animate-dropdown-fade">
              {/* Row 1: Reactions */}
              <div className="flex items-center justify-between gap-1">
                {MEETING_REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      onSendReaction(emoji);
                      setOpenPopover(null);
                    }}
                    className="w-9 h-9 rounded-lg hover:bg-white/10 text-[19px] flex items-center justify-center transition-transform hover:scale-110"
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              {/* Row 2: Quick Status Icons matching Image 6 */}
              <div className="flex items-center justify-between px-1 py-1.5 rounded-lg bg-[#2A2B2F]">
                <button
                  type="button"
                  onClick={() => {
                    onSendReaction("✅");
                    setOpenPopover(null);
                  }}
                  className="p-1.5 rounded hover:bg-white/10 text-emerald-400"
                  title="Yes"
                >
                  <CheckCircle2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSendReaction("❌");
                    setOpenPopover(null);
                  }}
                  className="p-1.5 rounded hover:bg-white/10 text-red-400"
                  title="No"
                >
                  <XCircle className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSendReaction("⏪");
                    setOpenPopover(null);
                  }}
                  className="p-1.5 rounded hover:bg-white/10 text-zinc-300"
                  title="Slower"
                >
                  <Rewind className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSendReaction("⏩");
                    setOpenPopover(null);
                  }}
                  className="p-1.5 rounded hover:bg-white/10 text-[#4EA1FF]"
                  title="Faster"
                >
                  <FastForward className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSendReaction("☕");
                    setOpenPopover(null);
                  }}
                  className="p-1.5 rounded hover:bg-white/10 text-zinc-200"
                  title="Need a break"
                >
                  <Coffee className="w-4 h-4" />
                </button>
              </div>

              {/* Row 3 & 4: Raise Hand & Be right back */}
              <button
                type="button"
                onClick={() => {
                  onToggleHand();
                  setOpenPopover(null);
                }}
                className={`w-full h-9 rounded-lg flex items-center justify-center gap-2 text-[12px] font-medium transition-colors ${
                  isHandRaised
                    ? "bg-amber-400 text-[#141517]"
                    : "bg-[#2A2B2F] hover:bg-[#34363B] text-white"
                }`}
              >
                <Hand className="w-3.5 h-3.5 text-amber-400" />
                <span>{isHandRaised ? "Lower Hand" : "Raise Hand"}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSendReaction("⏳");
                  setOpenPopover(null);
                }}
                className="w-full h-9 rounded-lg bg-[#2A2B2F] hover:bg-[#34363B] text-white flex items-center justify-center gap-2 text-[12px] font-medium"
              >
                <span>⏳</span>
                <span>Be right back</span>
              </button>
            </div>
          )}
        </div>

        <div className="relative hidden md:flex items-center">
          <ControlBtn
            onClick={() => {
              setOpenPopover(null);
              onToggleScreenShare();
            }}
            active={isScreenSharing}
            icon={<MonitorUp className="w-[18px] h-[18px]" />}
            label={isScreenSharing ? "Stop Share" : "Share"}
          />
          <button
            type="button"
            aria-label="Share options"
            onClick={() =>
              setOpenPopover((p) => (p === "share" ? null : "share"))
            }
            className="h-10 px-1 -ml-1 rounded-[6px] text-zinc-400 hover:text-white hover:bg-white/10 flex items-center"
          >
            <ChevronUp className="w-3 h-3" />
          </button>
          {openPopover === "share" && (
            <div className="absolute bottom-14 left-1/2 -translate-x-1/2 w-[220px] bg-[#1E1F22] border border-white/10 rounded-[12px] shadow-2xl p-2 text-[12px] text-zinc-200 z-50 animate-dropdown-fade space-y-1">
              <button
                type="button"
                onClick={() => {
                  onToggleScreenShare();
                  setOpenPopover(null);
                }}
                className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/10"
              >
                {isScreenSharing ? "Stop Sharing" : "Share Screen"}
              </button>
              <button
                type="button"
                onClick={() => {
                  onCopyInvite();
                  setOpenPopover(null);
                }}
                className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/10"
              >
                Copy Invite Link
              </button>
            </div>
          )}
        </div>

        {isHost && (
          <div className="hidden md:flex">
            <ControlBtn
              onClick={() => {
                setOpenPopover(null);
                onToggleDrawer("host_tools");
              }}
              active={activeDrawer === "host_tools"}
              icon={<Shield className="w-[18px] h-[18px]" />}
              label="Host tools"
              hideLabelMobile
            />
          </div>
        )}

        {/* More (...) Popover matching Image 5 (circle icon + Breakout Rooms, Whiteboards, Settings, Stop Incoming Video, Reset) */}
        <div className="relative">
          <ControlBtn
            onClick={() => setOpenPopover((p) => (p === "more" ? null : "more"))}
            active={openPopover === "more"}
            icon={
              <span className="w-[20px] h-[20px] rounded-full border-[1.5px] border-current flex items-center justify-center">
                <MoreHorizontal className="w-3.5 h-3.5" />
              </span>
            }
            label="More"
          />

          {openPopover === "more" && (
            <div className="absolute bottom-14 right-0 w-[264px] bg-[#1E1F22] border border-white/10 rounded-[12px] shadow-2xl p-3 text-white z-50 animate-dropdown-fade">
              <div className="grid grid-cols-3 gap-1.5 pb-3 border-b border-white/10 text-center">
                <button
                  type="button"
                  onClick={() => {
                    onToggleScreenShare();
                    setOpenPopover(null);
                  }}
                  className="md:hidden flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-white/10 text-[11px] text-zinc-200"
                >
                  <MonitorUp className="w-4 h-4" />
                  <span>{isScreenSharing ? "Stop Share" : "Share"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToggleHand();
                    setOpenPopover(null);
                  }}
                  className="sm:hidden flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-white/10 text-[11px] text-zinc-200"
                >
                  <Hand className="w-4 h-4 text-amber-400" />
                  <span>{isHandRaised ? "Lower Hand" : "Raise Hand"}</span>
                </button>
                {isHost && (
                  <button
                    type="button"
                    onClick={() => {
                      onToggleDrawer("host_tools");
                      setOpenPopover(null);
                    }}
                    className="md:hidden flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-white/10 text-[11px] text-zinc-200"
                  >
                    <Shield className="w-4 h-4" />
                    <span>Host tools</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onCopyInvite();
                    setOpenPopover(null);
                  }}
                  className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-white/10 text-[11px] text-zinc-200"
                >
                  <LayoutGrid className="w-4 h-4" />
                  <span>Breakout Rooms</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOpenPopover(null)}
                  className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-white/10 text-[11px] text-zinc-200"
                >
                  <PenTool className="w-4 h-4" />
                  <span>Whiteboards</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToggleDrawer("host_tools");
                    setOpenPopover(null);
                  }}
                  className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-white/10 text-[11px] text-zinc-200"
                >
                  <Settings className="w-4 h-4" />
                  <span>Settings</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStopIncomingVideo((v) => !v)}
                  className={`flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-white/10 text-[11px] ${
                    stopIncomingVideo ? "text-[#4EA1FF]" : "text-zinc-200"
                  }`}
                >
                  <VideoOff className="w-4 h-4" />
                  <span className="leading-tight">
                    {stopIncomingVideo ? "Start Incoming" : "Stop Incoming Video"}
                  </span>
                </button>
              </div>
              <div className="pt-2.5 flex items-center justify-center gap-2 text-[11px]">
                <span className="text-zinc-400">Reset to default</span>
                <button
                  type="button"
                  onClick={() => {
                    setStopIncomingVideo(false);
                    setMirrorVideo(true);
                    setOpenPopover(null);
                  }}
                  className="text-[#4EA1FF] hover:underline font-medium"
                >
                  Reset
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right: Red Octagonal End Button matching Image 3 */}
      <div>
        <button
          type="button"
          onClick={onLeaveOrEnd}
          aria-label={isHost ? "End" : "Leave"}
          className="flex flex-col items-center justify-center px-2 py-1 rounded-lg hover:bg-white/10 transition-colors"
        >
          <OctagonX className="w-[21px] h-[21px] text-white fill-[#E02828]" />
          <span className="mt-0.5 text-[11px] font-medium text-zinc-200 leading-none">
            {isHost ? "End" : "Leave"}
          </span>
        </button>
      </div>
    </footer>
  );
}

function ControlBtn({
  icon,
  label,
  onClick,
  active = false,
  danger = false,
  hasChevron = false,
  badge,
  badgeTone = "neutral",
  hideLabelMobile = false,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
  danger?: boolean;
  hasChevron?: boolean;
  badge?: number;
  badgeTone?: "neutral" | "blue";
  hideLabelMobile?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex flex-col items-center justify-center px-1.5 sm:px-2.5 py-1 rounded-[8px] transition-colors min-w-[40px] sm:min-w-[46px] ${
        active
          ? "bg-[#2C2D32] text-white"
          : "text-zinc-200 hover:bg-white/10 hover:text-white"
      }`}
    >
      <div className="relative flex items-center gap-0.5">
        <span className={danger ? "text-[#EF4444]" : ""}>{icon}</span>
        {hasChevron && <ChevronUp className="w-2.5 h-2.5 text-zinc-400" />}
        {badge !== undefined && (
          <span
            className={`absolute -top-1 -right-2.5 text-[10px] font-medium leading-none flex items-center justify-center ${
              badgeTone === "blue"
                ? "min-w-[14px] h-[14px] px-1 rounded-full bg-[#0D6BDE] text-white font-bold"
                : "text-zinc-200"
            }`}
          >
            {badge}
          </span>
        )}
      </div>
      <span
        className={`mt-1 text-[11px] font-normal leading-none ${
          hideLabelMobile ? "hidden md:inline" : ""
        }`}
      >
        {label}
      </span>
    </button>
  );
}
