"use client";

import React, { useEffect, useRef } from "react";
import { Hand, Mic, MicOff, Monitor } from "lucide-react";
import { getInitials } from "@/components/ui/Avatar";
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

  const hasLiveVideoTrack =
    Boolean(stream) &&
    stream!.getVideoTracks().some((t) => t.readyState === "live" && t.enabled);

  const showVideo =
    (participant.is_video_on || participant.is_screen_sharing) && hasLiveVideoTrack;

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !stream) return;
    if (el.srcObject !== stream) {
      el.srcObject = stream;
    }
    if (showVideo) {
      el.play().catch(() => {});
    }
  }, [stream, showVideo]);

  const initial = getInitials(participant.display_name).slice(0, 1);

  return (
    <div
      className={`relative rounded-[2px] overflow-hidden bg-[#1A1A1A] border transition-all duration-150 flex items-center justify-center select-none ${
        participant.is_screen_sharing
          ? "border-[#22C55E]"
          : isSpeaking && !participant.is_muted
          ? "border-[#22C55E] animate-speaking"
          : "border-transparent"
      } ${compact ? "aspect-video" : "w-full h-full min-h-[190px]"}`}
    >
      {/* Keep <video> mounted across video off/on toggles so srcObject never drops to a black frame */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={isLocal}
        className={`w-full h-full ${
          showVideo ? "block" : "hidden"
        } ${
          participant.is_screen_sharing
            ? "object-contain bg-black"
            : `object-cover ${isLocal ? "-scale-x-100" : ""}`
        }`}
      />
      {!showVideo && (
        /* Square teal avatar box matching Zoom screenshot */
        <div
          className={`flex items-center justify-center rounded-[3px] bg-[#007B83] text-white font-normal select-none ${
            compact ? "w-12 h-12 text-[20px]" : "w-[84px] h-[84px] text-[40px]"
          }`}
        >
          {initial}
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

      {/* Bottom-left flush dark tag matching Zoom screenshot */}
      <div className="absolute bottom-0 left-0 max-w-[85%] inline-flex items-center gap-1.5 px-2 py-1 rounded-tr-[4px] bg-black/75 text-white text-[12px] font-normal">
        {participant.is_muted ? (
          <MicOff className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
        ) : (
          <Mic className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        )}
        <span className="truncate uppercase tracking-tight">
          {participant.display_name}
          {isLocal ? "" : ""}
        </span>
      </div>
    </div>
  );
}
