"use client";

import React, { useState } from "react";
import {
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
  PenTool,
  Rewind,
  Settings,
  Shield,
  Users,
  Video,
  VideoOff,
  X,
  CheckCircle2,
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
  const [openPopover, setOpenPopover] = useState<"react" | "more" | null>(null);

  return (
    <footer className="h-[58px] bg-[#161719] border-t border-white/10 px-3 sm:px-5 flex items-center justify-between gap-2 shrink-0 z-30 relative">
      {/* Left: Unmute ^ and Video ^ (matches Image 3) */}
      <div className="flex items-center gap-2">
        <ControlBtn
          onClick={onToggleMute}
          danger={isMuted}
          hasChevron
          icon={isMuted ? <MicOff className="w-[18px] h-[18px]" /> : <Mic className="w-[18px] h-[18px]" />}
          label={isMuted ? "Unmute" : "Mute"}
        />
        <ControlBtn
          onClick={onToggleVideo}
          danger={!isVideoOn}
          hasChevron
          icon={isVideoOn ? <Video className="w-[18px] h-[18px]" /> : <VideoOff className="w-[18px] h-[18px]" />}
          label="Video"
        />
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
        <div className="relative">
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

        <ControlBtn
          onClick={onToggleScreenShare}
          active={isScreenSharing}
          hasChevron
          icon={<MonitorUp className="w-[18px] h-[18px]" />}
          label={isScreenSharing ? "Stop Share" : "Share"}
        />

        {isHost && (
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
        )}

        {/* More (...) Popover matching Image 5 */}
        <div className="relative">
          <ControlBtn
            onClick={() => setOpenPopover((p) => (p === "more" ? null : "more"))}
            active={openPopover === "more"}
            icon={<MoreHorizontal className="w-[18px] h-[18px]" />}
            label="More"
          />

          {openPopover === "more" && (
            <div className="absolute bottom-14 right-0 w-[260px] bg-[#1E1F22] border border-white/10 rounded-[12px] shadow-2xl p-3 text-white z-50 animate-dropdown-fade">
              <div className="grid grid-cols-3 gap-2 pb-3 border-b border-white/10 text-center">
                <button
                  type="button"
                  onClick={() => {
                    onCopyInvite();
                    setOpenPopover(null);
                  }}
                  className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-white/10 text-[11px] text-zinc-200"
                >
                  <LayoutGrid className="w-4 h-4" />
                  <span>Invite Link</span>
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
              </div>
              <div className="pt-2.5 flex items-center justify-between text-[11px] px-1">
                <span className="text-zinc-400">Zoom Web Client Toolbar</span>
                <button
                  type="button"
                  onClick={() => setOpenPopover(null)}
                  className="text-[#4EA1FF] hover:underline font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right: Red Rounded Square End Button matching Image 3 */}
      <div>
        <button
          type="button"
          onClick={onLeaveOrEnd}
          aria-label={isHost ? "End" : "Leave"}
          className="flex flex-col items-center justify-center px-2 py-1 rounded-lg hover:bg-white/10 transition-colors"
        >
          <span className="w-6 h-5 rounded-[6px] bg-[#E02828] flex items-center justify-center text-white">
            <X className="w-3.5 h-3.5 stroke-[2.5]" />
          </span>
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
      className={`relative flex flex-col items-center justify-center px-2 sm:px-2.5 py-1 rounded-[8px] transition-colors min-w-[46px] ${
        active
          ? "bg-[#2C2D32] text-white"
          : danger
          ? "text-[#EF4444] hover:bg-white/10"
          : "text-zinc-200 hover:bg-white/10 hover:text-white"
      }`}
    >
      <div className="relative flex items-center gap-0.5">
        {icon}
        {hasChevron && <ChevronUp className="w-2.5 h-2.5 text-zinc-400" />}
        {badge !== undefined && (
          <span
            className={`absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center ${
              badgeTone === "blue" ? "bg-[#0D6BDE] text-white" : "bg-zinc-600 text-white"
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
