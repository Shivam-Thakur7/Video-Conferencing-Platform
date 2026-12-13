"use client";

import React, { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Video, VideoOff, ArrowLeft } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { ZoomLogo } from "@/components/ui/ZoomLogo";
import type { Meeting } from "@/types/zoom";

interface PreJoinLobbyProps {
  meeting: Meeting;
  initialDisplayName?: string;
  onJoin: (opts: { displayName: string; isMuted: boolean; isVideoOn: boolean }) => void;
  onBack: () => void;
}

export function PreJoinLobby({
  meeting,
  initialDisplayName = "",
  onJoin,
  onBack,
}: PreJoinLobbyProps) {
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [hasCamera, setHasCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    let active = true;
    navigator.mediaDevices
      ?.getUserMedia({ audio: true, video: true })
      .then((stream) => {
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        setHasCamera(stream.getVideoTracks().length > 0);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(() => {
        setHasCamera(false);
      });

    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => {
    const stream = streamRef.current;
    if (!stream) return;
    stream.getVideoTracks().forEach((t) => {
      t.enabled = isVideoOn;
    });
    const el = videoRef.current;
    if (el) {
      if (el.srcObject !== stream) el.srcObject = stream;
      if (hasCamera && isVideoOn) el.play().catch(() => {});
    }
  }, [hasCamera, isVideoOn]);

  useEffect(() => {
    streamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !isMuted;
    });
  }, [isMuted]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    onJoin({
      displayName: displayName.trim(),
      isMuted,
      isVideoOn: isVideoOn && hasCamera,
    });
  };

  return (
    <div className="min-h-screen bg-[#ECEEF2] flex flex-col justify-between p-4 sm:p-8">
      <div className="flex items-center justify-between max-w-4xl w-full mx-auto">
        <ZoomLogo tone="blue" showWorkplace />
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#00053D] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Workplace
        </button>
      </div>

      <div className="max-w-3xl w-full mx-auto bg-white rounded-2xl shadow-[0_24px_64px_rgba(0,5,61,0.14)] border border-[#E2E6EC] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Camera Preview */}
        <div className="md:col-span-7 relative aspect-video rounded-2xl bg-[#1A1B1E] overflow-hidden flex items-center justify-center">
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className={`w-full h-full object-cover -scale-x-100 ${
              hasCamera && isVideoOn ? "block" : "hidden"
            }`}
          />
          {!(hasCamera && isVideoOn) && (
            <div className="flex flex-col items-center gap-2 text-white">
              <Avatar name={displayName || "Guest"} size="xl" />
              <span className="text-[12px] text-zinc-400">
                {hasCamera ? "Camera is off" : "No camera preview"}
              </span>
            </div>
          )}

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              className={`h-9 px-3 rounded-full text-[12px] font-medium flex items-center gap-1.5 transition-colors ${
                isMuted
                  ? "bg-[#E02828] text-white"
                  : "bg-black/60 hover:bg-black/80 text-white backdrop-blur-sm"
              }`}
            >
              {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              {isMuted ? "Muted" : "Mic On"}
            </button>
            <button
              type="button"
              onClick={() => setIsVideoOn((v) => !v)}
              className={`h-9 px-3 rounded-full text-[12px] font-medium flex items-center gap-1.5 transition-colors ${
                !isVideoOn
                  ? "bg-[#E02828] text-white"
                  : "bg-black/60 hover:bg-black/80 text-white backdrop-blur-sm"
              }`}
            >
              {isVideoOn ? <Video className="w-3.5 h-3.5" /> : <VideoOff className="w-3.5 h-3.5" />}
              {isVideoOn ? "Video On" : "Video Off"}
            </button>
          </div>
        </div>

        {/* Join Form */}
        <form onSubmit={handleSubmit} className="md:col-span-5 space-y-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0B5CFF]">
              Meeting ID: {meeting.formatted_meeting_number}
            </span>
            <h1 className="mt-1 text-[20px] font-bold text-[#222325] tracking-[-0.4px]">
              {meeting.topic}
            </h1>
            <p className="mt-1 text-[12px] text-[#5E6670]">
              Hosted by {meeting.host_name}
            </p>
          </div>

          <div>
            <label
              htmlFor="lobby-display-name"
              className="block text-[13px] font-medium text-[#222325] mb-1.5"
            >
              Your Display Name
            </label>
            <input
              id="lobby-display-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Enter your name"
              className="w-full h-[40px] px-3.5 rounded-[12px] border border-[#C1C6CE] text-[14px] text-[#222325] focus:outline-none focus:border-[#0D6BDE] focus:ring-2 focus:ring-[#0D6BDE]/20"
              autoFocus
              required
            />
          </div>

          <button
            type="submit"
            disabled={!displayName.trim()}
            className="w-full h-[40px] rounded-[12px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[14px] font-semibold transition-colors disabled:opacity-40"
          >
            Join Meeting
          </button>
        </form>
      </div>

      <p className="text-center text-[12px] text-[#5E6670]">
        Zoom Workplace Web Client • End-to-end WebRTC media
      </p>
    </div>
  );
}
