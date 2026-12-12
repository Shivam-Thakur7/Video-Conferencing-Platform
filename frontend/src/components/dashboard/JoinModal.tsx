"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Link2, User as UserIcon } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { api, extractMeetingNumber } from "@/lib/api";
import type { Meeting } from "@/types/zoom";

interface JoinModalProps {
  open: boolean;
  onClose: () => void;
  defaultDisplayName: string;
  initialMeetingInput?: string;
  onJoinedRedirect: (params: {
    meetingNumber: string;
    displayName: string;
    muteAudio: boolean;
    videoOff: boolean;
  }) => void;
}

export function JoinModal({
  open,
  onClose,
  defaultDisplayName,
  initialMeetingInput = "",
  onJoinedRedirect,
}: JoinModalProps) {
  const [meetingInput, setMeetingInput] = useState(initialMeetingInput);
  const [displayName, setDisplayName] = useState(defaultDisplayName);
  const [muteAudio, setMuteAudio] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const [validating, setValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matchedMeeting, setMatchedMeeting] = useState<Meeting | null>(null);

  useEffect(() => {
    if (open) {
      setMeetingInput(initialMeetingInput);
      setDisplayName(defaultDisplayName);
      setError(null);
      setMatchedMeeting(null);
    }
  }, [open, initialMeetingInput, defaultDisplayName]);

  // Live debounced validation when user enters a full Meeting ID or link
  useEffect(() => {
    if (!open) return;
    const digits = extractMeetingNumber(meetingInput);
    if (digits.length < 9) {
      setMatchedMeeting(null);
      setError(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await api.validateMeeting(meetingInput);
        if (res.valid && res.meeting) {
          setMatchedMeeting(res.meeting);
          setError(null);
        } else {
          setMatchedMeeting(null);
        }
      } catch {
        setMatchedMeeting(null);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [meetingInput, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!meetingInput.trim()) {
      setError("Please enter a Meeting ID or invite link.");
      return;
    }
    if (!displayName.trim()) {
      setError("Please enter your display name before joining.");
      return;
    }

    setValidating(true);
    try {
      const res = await api.validateMeeting(meetingInput);
      if (!res.valid || !res.meeting) {
        setError(res.reason || "Invalid meeting ID. Please check and try again.");
        return;
      }

      onJoinedRedirect({
        meetingNumber: res.meeting.meeting_number,
        displayName: displayName.trim(),
        muteAudio,
        videoOff,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to verify meeting.");
    } finally {
      setValidating(false);
    }
  };

  const canAttemptJoin = meetingInput.trim().length > 0 && displayName.trim().length > 0;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Join Meeting"
      subtitle="Enter a Zoom Meeting ID or paste an invite link"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="join-meeting-id"
            className="block text-[13px] font-medium text-[#222325] mb-1.5"
          >
            Meeting ID or Personal Link Name
          </label>
          <div className="relative">
            <Link2 className="w-4 h-4 text-[#8B939E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="join-meeting-id"
              type="text"
              value={meetingInput}
              onChange={(e) => {
                setMeetingInput(e.target.value);
                setError(null);
              }}
              placeholder="e.g. 847 2910 4821 or https://.../meeting/84729104821"
              className="w-full h-[40px] pl-10 pr-4 rounded-[12px] border border-[#C1C6CE] bg-white text-[14px] text-[#222325] placeholder:text-[#939BA4] focus:outline-none focus:border-[#0D6BDE] focus:ring-2 focus:ring-[#0D6BDE]/20 transition-all"
              autoFocus
            />
          </div>
          {matchedMeeting && (
            <div className="mt-2 flex items-center gap-2 px-3 py-2 rounded-xl bg-[#E6F0FF]/70 text-[#00053D] text-[12px]">
              <CheckCircle2 className="w-4 h-4 text-[#0B5CFF] shrink-0" />
              <span className="truncate">
                Verified: <strong>{matchedMeeting.topic}</strong> (Host:{" "}
                {matchedMeeting.host_name})
              </span>
            </div>
          )}
        </div>

        <div>
          <label
            htmlFor="join-display-name"
            className="block text-[13px] font-medium text-[#222325] mb-1.5"
          >
            Your Display Name
          </label>
          <div className="relative">
            <UserIcon className="w-4 h-4 text-[#8B939E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="join-display-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Enter your name"
              className="w-full h-[40px] pl-10 pr-4 rounded-[12px] border border-[#C1C6CE] bg-white text-[14px] text-[#222325] placeholder:text-[#939BA4] focus:outline-none focus:border-[#0D6BDE] focus:ring-2 focus:ring-[#0D6BDE]/20 transition-all"
            />
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          <label className="flex items-center gap-2.5 text-[13px] text-[#222325] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={muteAudio}
              onChange={(e) => setMuteAudio(e.target.checked)}
              className="w-4 h-4 rounded border-[#C1C6CE] text-[#0D6BDE] focus:ring-[#0D6BDE]"
            />
            <span>Don&apos;t connect to audio</span>
          </label>
          <label className="flex items-center gap-2.5 text-[13px] text-[#222325] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={videoOff}
              onChange={(e) => setVideoOff(e.target.checked)}
              className="w-4 h-4 rounded border-[#C1C6CE] text-[#0D6BDE] focus:ring-[#0D6BDE]"
            />
            <span>Turn off my video</span>
          </label>
        </div>

        {error && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-[#B91C1C] text-[13px]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#EFF2F6]">
          <button
            type="button"
            onClick={onClose}
            className="h-[36px] px-4 rounded-[12px] bg-[#F1F4F6] hover:bg-[#E5E9EE] text-[#0D6BDE] text-[14px] font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!canAttemptJoin || validating}
            className={`h-[36px] px-5 rounded-[12px] text-[14px] font-semibold transition-colors ${
              canAttemptJoin
                ? "bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white"
                : "bg-[#ADB1B8]/25 text-[#ADB1B8] cursor-not-allowed"
            }`}
          >
            {validating ? "Joining..." : "Join"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
