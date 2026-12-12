"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, Play, Video } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { TIMEZONE_OPTIONS } from "@/config/zoomData";
import { api, buildInviteUrl, formatZoomInvitation } from "@/lib/api";
import type { Meeting, User } from "@/types/zoom";

export function InvitePreviewModal({
  meeting,
  onClose,
  onStart,
}: {
  meeting: Meeting | null;
  onClose: () => void;
  onStart: (meeting: Meeting) => void;
}) {
  const [copied, setCopied] = useState(false);

  if (!meeting) return null;

  const inviteText = formatZoomInvitation(meeting);
  const inviteUrl = buildInviteUrl(meeting);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(inviteText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal
      open={Boolean(meeting)}
      onClose={onClose}
      title={meeting.topic}
      subtitle={`Meeting ID: ${meeting.formatted_meeting_number} • Passcode: ${meeting.passcode}`}
      maxWidthClass="max-w-[520px]"
    >
      <div className="space-y-4">
        <div>
          <label className="block text-[12px] font-semibold text-[#5E6670] uppercase tracking-wider mb-1">
            Shareable Invite Link
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={inviteUrl}
              className="flex-1 h-9 px-3 rounded-[10px] border border-[#D4DAE3] bg-[#F4F6FA] text-[13px] font-mono text-[#00053D]"
            />
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(inviteUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="h-9 px-3 rounded-[10px] bg-[#E6F0FF] text-[#00053D] text-[12px] font-semibold hover:bg-[#D5E6FF]"
            >
              Copy URL
            </button>
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-semibold text-[#5E6670] uppercase tracking-wider mb-1">
            Full Zoom Invitation
          </label>
          <pre className="p-3.5 rounded-xl bg-[#F4F6FA] border border-[#E2E6EC] text-[12px] text-[#222325] whitespace-pre-wrap font-mono leading-5">
            {inviteText}
          </pre>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#EFF2F6]">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[12px] bg-[#F1F4F6] hover:bg-[#E4E8EE] text-[#00053D] text-[13px] font-semibold"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            {copied ? "Copied!" : "Copy Invitation"}
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onStart(meeting);
            }}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[12px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[13px] font-semibold"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            {meeting.status === "ended" ? "Restart Meeting" : "Start Meeting"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function SettingsModal({
  open,
  onClose,
  user,
  onUserUpdated,
}: {
  open: boolean;
  onClose: () => void;
  user: User | null;
  onUserUpdated: (user: User) => void;
}) {
  const [displayName, setDisplayName] = useState(user?.display_name || "Shivam Tiwari");
  const [timezone, setTimezone] = useState(user?.timezone || "Asia/Kolkata");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && user) {
      setDisplayName(user.display_name);
      setTimezone(user.timezone);
    }
  }, [open, user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    setSaving(true);
    try {
      const parts = displayName.trim().split(/\s+/);
      const updated = await api.updateMe({
        first_name: parts[0],
        last_name: parts.slice(1).join(" ") || "User",
        display_name: displayName.trim(),
        timezone,
      });
      onUserUpdated(updated);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Workplace Profile & Settings"
      subtitle="Default signed-in user configuration (no login required)"
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block text-[13px] font-medium text-[#222325] mb-1.5">
            Host Display Name
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full h-[40px] px-3.5 rounded-[12px] border border-[#C1C6CE] text-[14px] focus:outline-none focus:border-[#0D6BDE]"
          />
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#222325] mb-1.5">
            Default Time Zone
          </label>
          <select
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="w-full h-[40px] px-3 rounded-[12px] border border-[#C1C6CE] text-[13px] bg-white focus:outline-none focus:border-[#0D6BDE]"
          >
            {TIMEZONE_OPTIONS.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-xl bg-[#F4F6FA] border border-[#E2E6EC] p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0B5CFF] text-white flex items-center justify-center shrink-0">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[13px] font-semibold text-[#00053D]">
              WebRTC & Audio Devices Ready
            </p>
            <p className="text-[12px] text-[#5E6670]">
              Camera and microphone permissions are requested gracefully when entering a meeting room.
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-2 border-t border-[#EFF2F6]">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-[12px] bg-[#F1F4F6] text-[#0D6BDE] text-[14px] font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="h-9 px-5 rounded-[12px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[14px] font-semibold"
          >
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
