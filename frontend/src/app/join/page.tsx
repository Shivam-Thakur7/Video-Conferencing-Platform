"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Globe } from "lucide-react";
import { ZoomLogo } from "@/components/ui/ZoomLogo";
import { api, extractMeetingNumber } from "@/lib/api";
import type { Meeting } from "@/types/zoom";

export default function StandaloneJoinPage() {
  const router = useRouter();
  const [meetingInput, setMeetingInput] = useState("");
  const [displayName, setDisplayName] = useState("Shivam Tiwari");
  const [muteAudio, setMuteAudio] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matched, setMatched] = useState<Meeting | null>(null);
  const [validating, setValidating] = useState(false);

  const handleMeetingChange = async (val: string) => {
    setMeetingInput(val);
    setError(null);
    const digits = extractMeetingNumber(val);
    if (digits.length >= 9) {
      try {
        const res = await api.validateMeeting(val);
        setMatched(res.valid && res.meeting ? res.meeting : null);
      } catch {
        setMatched(null);
      }
    } else {
      setMatched(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!meetingInput.trim() || !displayName.trim()) {
      setError("Please enter both a Meeting ID and your display name.");
      return;
    }

    setValidating(true);
    try {
      const res = await api.validateMeeting(meetingInput);
      if (!res.valid || !res.meeting) {
        setError(res.reason || "Invalid meeting ID. Please check and try again.");
        return;
      }
      const qs = new URLSearchParams({
        name: displayName.trim(),
        audio: muteAudio ? "off" : "on",
        video: videoOff ? "off" : "on",
      });
      router.push(`/meeting/${res.meeting.meeting_number}?${qs.toString()}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to join meeting.");
    } finally {
      setValidating(false);
    }
  };

  const ready = meetingInput.trim().length > 0 && displayName.trim().length > 0;

  return (
    <div className="min-h-screen bg-white flex flex-col justify-between">
      {/* Top Bar matching zoom.us/join (real_zoom_us_join.png) */}
      <header className="h-[68px] px-6 sm:px-10 flex items-center justify-between">
        <Link href="/" aria-label="Zoom Home">
          <ZoomLogo tone="blue" />
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/#cta"
            className="h-[38px] px-5 rounded-full border border-[#0B5CFF] text-[#0B5CFF] hover:bg-[#F3F8FF] text-[14px] font-semibold inline-flex items-center"
          >
            Support
          </Link>
          <Link
            href="/workspace"
            className="h-[38px] px-5 rounded-full bg-[#0B5CFF] hover:bg-[#0047D6] text-white text-[14px] font-semibold inline-flex items-center"
          >
            Open Workplace
          </Link>
        </div>
      </header>

      {/* Centered 360px Join Form matching real_zoom_us_join.png */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-10">
        <h1 className="text-[24px] font-semibold text-[#222325] mb-8">Join Meeting</h1>

        <form onSubmit={handleSubmit} className="w-full max-w-[360px] space-y-4">
          <div>
            <label
              htmlFor="standalone-meeting-id"
              className="block text-[14px] font-normal text-[#232333] mb-2"
            >
              Meeting ID or Personal Link Name
            </label>
            <input
              id="standalone-meeting-id"
              type="text"
              value={meetingInput}
              onChange={(e) => handleMeetingChange(e.target.value)}
              placeholder="Enter Meeting ID or Personal Link Name"
              className="w-full h-[40px] px-4 rounded-[12px] border border-[#C1C6CE] text-[15px] text-[#232333] placeholder:text-[#8E95A0] focus:outline-none focus:border-[#0D6BDE] focus:ring-2 focus:ring-[#0D6BDE]/20"
              autoFocus
            />
            {matched && (
              <div className="mt-2 flex items-center gap-2 px-3 py-2 rounded-xl bg-[#E6F0FF] text-[#00053D] text-[12px]">
                <CheckCircle2 className="w-4 h-4 text-[#0B5CFF] shrink-0" />
                <span className="truncate">
                  Verified: <strong>{matched.topic}</strong>
                </span>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="standalone-display-name"
              className="block text-[14px] font-normal text-[#232333] mb-2"
            >
              Your Display Name
            </label>
            <input
              id="standalone-display-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Enter your display name"
              className="w-full h-[40px] px-4 rounded-[12px] border border-[#C1C6CE] text-[15px] text-[#232333] focus:outline-none focus:border-[#0D6BDE] focus:ring-2 focus:ring-[#0D6BDE]/20"
            />
          </div>

          <div className="flex items-center justify-between text-[13px] text-[#5E6670]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={muteAudio}
                onChange={(e) => setMuteAudio(e.target.checked)}
                className="rounded text-[#0D6BDE]"
              />
              <span>Mute audio</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={videoOff}
                onChange={(e) => setVideoOff(e.target.checked)}
                className="rounded text-[#0D6BDE]"
              />
              <span>Turn off video</span>
            </label>
          </div>

          <p className="text-[12px] text-[#5E6670] leading-4">
            By clicking &quot;Join&quot;, you agree to our{" "}
            <Link href="/#cta" className="text-[#0B5CFF] hover:underline">
              Terms of Services
            </Link>{" "}
            and{" "}
            <Link href="/#cta" className="text-[#0B5CFF] hover:underline">
              Privacy Statement
            </Link>
          </p>

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-[#B91C1C] text-[13px]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!ready || validating}
            className={`w-full h-[40px] rounded-[12px] text-[16px] font-medium transition-colors ${
              ready
                ? "bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white"
                : "bg-[#525280]/10 text-[#909096] cursor-not-allowed"
            }`}
          >
            {validating ? "Joining..." : "Join"}
          </button>

          <div className="pt-4 text-center">
            <Link
              href="/workspace"
              className="text-[13px] text-[#0B5CFF] hover:underline font-medium"
            >
              Join a meeting from an H.323/SIP room system
            </Link>
          </div>
        </form>
      </main>

      <footer className="py-6 px-4 text-center text-[12px] text-[#6E7680] flex flex-wrap items-center justify-center gap-4">
        <span>© 2026 Zoom Communications, Inc. All rights reserved. Privacy &amp; Legal Policies</span>
        <span className="inline-flex items-center gap-1 text-[#0B5CFF]">
          <Globe className="w-3.5 h-3.5" />
          English ▾
        </span>
      </footer>
    </div>
  );
}
