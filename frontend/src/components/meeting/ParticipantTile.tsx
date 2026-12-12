"use client";

import React, { useEffect, useRef } from "react";
import { Hand, Mic, MicOff, Monitor, Crown } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import type { Participant } from "@/types/zoom";

interface ParticipantTileProps {
  participant: Participant;
  stream: MediaStream | null;
  isLocal: boolean;
  isSpeaking?: boolean;
  compact?: boolean;
}

export function ParticipantTile({
  participant,
  stream,
  isLocal,
  isSpeaking = false,
  compact = false,
}: ParticipantTileProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (stream && el.srcObject !== stream) {
      el.srcObject = stream;
    }
  }, [stream]);

  const hasLiveVideoTrack =
    Boolean(stream) &&
    stream!.getVideoTracks().some((t) => t.readyState === "live" && t.enabled);

  const showVideo =
    (participant.is_video_on || participant.is_screen_sharing) && hasLiveVideoTrack;

  return (
    <div
      className={`relative rounded-[14px] overflow-hidden bg-[#222328] border transition-all duration-150 flex items-center justify-center select-none ${
        participant.is_screen_sharing
          ? "border-[#22C55E]"
          : isSpeaking && !participant.is_muted
          ? "border-[#22C55E] animate-speaking"
          : "border-white/10"
      } ${compact ? "aspect-video" : "w-full h-full min-h-[190px]"}`}
    >
      {showVideo ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal}
          className={`w-full h-full ${
            participant.is_screen_sharing
              ? "object-contain bg-black"
              : `object-cover ${isLocal ? "-scale-x-100" : ""}`
          }`}
        />
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 p-4">
          <Avatar name={participant.display_name} size={compact ? "md" : "xl"} />
        </div>
      )}

      {/* Top badges: Hand Raised & Screen Sharing */}
      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
        {participant.is_hand_raised ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400/95 text-[#141517] text-[11px] font-bold shadow">
            <Hand className="w-3.5 h-3.5" />
            Hand Raised
          </span>
        ) : (
          <span />
        )}

        {participant.is_screen_sharing && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/90 text-white text-[11px] font-semibold shadow">
            <Monitor className="w-3.5 h-3.5" />
            Sharing Screen
          </span>
        )}
      </div>

      {/* Bottom-left translucent name pill (matches zoom.com meeting preview) */}
      <div className="absolute bottom-2.5 left-2.5 max-w-[85%] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0F1115]/75 backdrop-blur-md text-white text-[12px] font-medium border border-white/10">
        {participant.is_muted ? (
          <MicOff className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
        ) : (
          <Mic className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        )}
        <span className="truncate">
          {participant.display_name}
          {isLocal ? " (You)" : ""}
        </span>
        {participant.role === "host" && (
          <Crown className="w-3 h-3 text-amber-400 shrink-0" aria-label="Host" />
        )}
      </div>
    </div>
  );
}
