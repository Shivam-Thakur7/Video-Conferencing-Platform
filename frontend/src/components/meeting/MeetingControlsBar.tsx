"use client";

import React, { useState } from "react";
import {
  Hand,
  MessageSquare,
  Mic,
  MicOff,
  MonitorUp,
  Smile,
  UserPlus,
  Users,
  Video,
  VideoOff,
  Shield,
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
  activeDrawer: "participants" | "chat" | null;
  onToggleMute: () => void;
  onToggleVideo: () => void;
  onToggleHand: () => void;
  onToggleScreenShare: () => void;
  onToggleDrawer: (drawer: "participants" | "chat") => void;
  onSendReaction: (emoji: string) => void;
  onCopyInvite: () => void;
  onMuteAll: () => void;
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
  onMuteAll,
  onLeaveOrEnd,
}: MeetingControlsBarProps) {
  const [reactOpen, setReactOpen] = useState(false);

  return (
    <footer className="bg-[#141517] border-t border-white/10 px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 shrink-0 z-30">
      {/* Left: Audio & Video */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <ControlBtn
          onClick={onToggleMute}
          danger={isMuted}
          icon={isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          label={isMuted ? "Unmute" : "Mute"}
        />
        <ControlBtn
          onClick={onToggleVideo}
          danger={!isVideoOn}
          icon={isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          label={isVideoOn ? "Stop Video" : "Start Video"}
        />
      </div>

      {/* Center: Security / Participants / Chat / Share / Reactions */}
      <div className="flex items-center gap-1 sm:gap-2 flex-wrap justify-center">
        {isHost && (
          <ControlBtn
            onClick={onMuteAll}
            icon={<Shield className="w-5 h-5 text-emerald-400" />}
            label="Mute All"
            hideLabelMobile
          />
        )}

        <ControlBtn
          onClick={() => onToggleDrawer("participants")}
          active={activeDrawer === "participants"}
          icon={<Users className="w-5 h-5" />}
          label="Participants"
          badge={participantCount}
        />

        <ControlBtn
          onClick={() => onToggleDrawer("chat")}
          active={activeDrawer === "chat"}
          icon={<MessageSquare className="w-5 h-5" />}
          label="Chat"
          badge={unreadChatCount > 0 ? unreadChatCount : undefined}
          badgeTone="blue"
        />

        <ControlBtn
          onClick={onToggleScreenShare}
          active={isScreenSharing}
          accentGreen={!isScreenSharing}
          icon={<MonitorUp className="w-5 h-5" />}
          label={isScreenSharing ? "Stop Share" : "Share Screen"}
        />

        <div className="relative">
          <ControlBtn
            onClick={() => setReactOpen((v) => !v)}
            active={reactOpen || isHandRaised}
            icon={<Smile className="w-5 h-5" />}
            label="React"
            hideLabelMobile
          />
          {reactOpen && (
            <div className="absolute bottom-14 left-1/2 -translate-x-1/2 bg-[#24252B] border border-white/15 rounded-2xl shadow-2xl p-2.5 flex flex-col gap-2 z-50 animate-dropdown-fade min-w-[230px]">
              <div className="flex items-center justify-between gap-1">
                {MEETING_REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      onSendReaction(emoji);
                      setReactOpen(false);
                    }}
                    className="w-9 h-9 rounded-xl hover:bg-white/10 text-[20px] flex items-center justify-center transition-transform hover:scale-110"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  onToggleHand();
                  setReactOpen(false);
                }}
                className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl text-[12px] font-semibold transition-colors ${
                  isHandRaised
                    ? "bg-amber-400 text-[#141517]"
                    : "bg-white/10 hover:bg-white/15 text-white"
                }`}
              >
                <Hand className="w-4 h-4" />
                {isHandRaised ? "Lower Hand" : "Raise Hand"}
              </button>
            </div>
          )}
        </div>

        <ControlBtn
          onClick={onCopyInvite}
          icon={<UserPlus className="w-5 h-5" />}
          label="Invite"
          hideLabelMobile
        />
      </div>

      {/* Right: End / Leave */}
      <div>
        <button
          type="button"
          onClick={onLeaveOrEnd}
          className="h-9 px-4 sm:px-5 rounded-[10px] bg-[#E02828] hover:bg-[#C81E1E] text-white text-[13px] font-semibold transition-colors"
        >
          {isHost ? "End" : "Leave"}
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
  accentGreen = false,
  badge,
  badgeTone = "neutral",
  hideLabelMobile = false,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
  danger?: boolean;
  accentGreen?: boolean;
  badge?: number;
  badgeTone?: "neutral" | "blue";
  hideLabelMobile?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex flex-col items-center justify-center px-2.5 sm:px-3 py-1.5 rounded-xl transition-colors min-w-[52px] ${
        active
          ? "bg-white/15 text-white"
          : danger
          ? "text-[#EF4444] hover:bg-red-500/15"
          : accentGreen
          ? "text-[#22C55E] hover:bg-emerald-500/15"
          : "text-zinc-200 hover:bg-white/10 hover:text-white"
      }`}
    >
      <div className="relative">
        {icon}
        {badge !== undefined && (
          <span
            className={`absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold flex items-center justify-center ${
              badgeTone === "blue" ? "bg-[#0B5CFF] text-white" : "bg-zinc-600 text-white"
            }`}
          >
            {badge}
          </span>
        )}
      </div>
      <span
        className={`mt-1 text-[11px] font-medium leading-none ${
          hideLabelMobile ? "hidden md:inline" : ""
        }`}
      >
        {label}
      </span>
    </button>
  );
}
