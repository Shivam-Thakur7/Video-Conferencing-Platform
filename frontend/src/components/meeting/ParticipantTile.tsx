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

  const initial = getInitials(participant.display_name).slice(0, 1);

  return (
    <div
      className={`relative rounded-[8px] overflow-hidden bg-[#1D1E20] border transition-all duration-150 flex items-center justify-center select-none ${
        participant.is_screen_sharing
          ? "border-[#22C55E]"
          : isSpeaking && !participant.is_muted
          ? "border-[#22C55E] animate-speaking"
          : "border-transparent"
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
        /* Square teal avatar box matching Image 3 of app.zoom.us/wc/ */
        <div
          className={`flex items-center justify-center rounded-[4px] bg-[#007B83] text-white font-medium select-none ${
            compact ? "w-12 h-12 text-[20px]" : "w-[74px] h-[74px] text-[34px]"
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

      {/* Bottom-left compact dark tag matching Image 3 */}
      <div className="absolute bottom-2 left-2 max-w-[85%] inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] bg-[#0B0B0D]/80 text-white text-[12px] font-normal">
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
