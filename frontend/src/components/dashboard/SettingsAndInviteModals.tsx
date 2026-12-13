"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, Headphones, MessageSquare, Play, Settings, User as UserIcon, Video } from "lucide-react";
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

type SettingsTab = "general" | "audio" | "video" | "chat" | "account";

const SETTINGS_NAV: Array<{ id: SettingsTab; label: string; icon: React.ReactNode }> = [
  { id: "general", label: "General", icon: <Settings className="w-4 h-4" /> },
  { id: "audio", label: "Audio", icon: <Headphones className="w-4 h-4" /> },
  { id: "video", label: "Video", icon: <Video className="w-4 h-4" /> },
  { id: "chat", label: "Chat", icon: <MessageSquare className="w-4 h-4" /> },
  { id: "account", label: "My account", icon: <UserIcon className="w-4 h-4" /> },
];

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
  const [tab, setTab] = useState<SettingsTab>("general");
  const [displayName, setDisplayName] = useState(user?.display_name || "Shivam Thakur");
  const [timezone, setTimezone] = useState(user?.timezone || "Asia/Kolkata");
  const [alwaysBrowser, setAlwaysBrowser] = useState(false);
  const [autoCall, setAutoCall] = useState(false);
  const [hdVideo, setHdVideo] = useState(true);
  const [mirrorVideo, setMirrorVideo] = useState(true);
  const [autoJoinAudio, setAutoJoinAudio] = useState(true);
  const [chatUnreadBadge, setChatUnreadBadge] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && user) {
      setDisplayName(user.display_name);
      setTimezone(user.timezone);
      try {
        setAlwaysBrowser(window.localStorage.getItem("zoom_always_join_browser") === "true");
      } catch {
        // ignore storage errors
      }
    }
  }, [open, user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    setSaving(true);
    try {
      try {
        window.localStorage.setItem("zoom_always_join_browser", String(alwaysBrowser));
      } catch {
        // ignore storage errors
      }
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
      title="Settings"
      maxWidthClass="max-w-[680px]"
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-5 min-h-[290px]">
          {/* Left Settings Nav matching steps/160 */}
          <div className="space-y-1 border-b sm:border-b-0 sm:border-r border-[#ECEEF2] pb-3 sm:pb-0 sm:pr-4">
            {SETTINGS_NAV.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-[13.5px] font-medium transition-colors text-left ${
                    active
                      ? "bg-[#0E71EB] text-white"
                      : "text-[#3B424D] hover:bg-[#F4F6FA]"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Pane Content */}
          <div className="space-y-5 text-[13.5px] text-[#222325]">
            {tab === "general" && (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold">Navigation</div>
                    <div className="text-[12px] text-[#5E6670] mt-0.5">
                      Drag items to reorder the toolbar
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAlwaysBrowser(false);
                      setAutoCall(false);
                    }}
                    className="text-[12px] font-semibold text-[#0D6BDE] hover:underline"
                  >
                    Reset to default
                  </button>
                </div>

                <div className="flex items-start justify-between gap-4 pt-1">
                  <div>
                    <div className="font-semibold">Always join from browser</div>
                    <div className="text-[12px] text-[#5E6670] mt-0.5">
                      Skip the Zoom App launcher web page and join the Meeting directly in the browser
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={alwaysBrowser}
                    onClick={() => setAlwaysBrowser((v) => !v)}
                    className={`w-10 h-5 rounded-full relative transition-colors shrink-0 ${
                      alwaysBrowser ? "bg-[#0D6BDE]" : "bg-[#555B62]"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                        alwaysBrowser ? "left-[22px]" : "left-0.5"
                      }`}
                    />
                  </button>
                </div>

                <div>
                  <div className="font-semibold mb-1.5">Auto-call</div>
                  <label className="inline-flex items-center gap-2 text-[13px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoCall}
                      onChange={(e) => setAutoCall(e.target.checked)}
                      className="w-4 h-4 accent-[#0D6BDE] rounded"
                    />
                    <span>Automatically receive a call when a scheduled meeting starts</span>
                  </label>
                </div>
              </>
            )}

            {tab === "audio" && (
              <div className="space-y-4">
                <div>
                  <label className="block font-semibold mb-1.5">Speaker &amp; Microphone</label>
                  <select className="w-full h-9 px-3 rounded-[10px] border border-[#C1C6CE] bg-white text-[13px]">
                    <option>Same as System (Default WebRTC Audio)</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoJoinAudio}
                    onChange={(e) => setAutoJoinAudio(e.target.checked)}
                    className="w-4 h-4 accent-[#0D6BDE]"
                  />
                  <span>Automatically join computer audio when entering a meeting</span>
                </label>
              </div>
            )}

            {tab === "video" && (
              <div className="space-y-3.5">
                <div>
                  <label className="block font-semibold mb-1.5">Camera Device</label>
                  <select className="w-full h-9 px-3 rounded-[10px] border border-[#C1C6CE] bg-white text-[13px]">
                    <option>Integrated Webcam (Browser Default)</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hdVideo}
                    onChange={(e) => setHdVideo(e.target.checked)}
                    className="w-4 h-4 accent-[#0D6BDE]"
                  />
                  <span>HD Video quality (720p)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mirrorVideo}
                    onChange={(e) => setMirrorVideo(e.target.checked)}
                    className="w-4 h-4 accent-[#0D6BDE]"
                  />
                  <span>Mirror my video</span>
                </label>
              </div>
            )}

            {tab === "chat" && (
              <div className="space-y-3">
                <div className="font-semibold">Team Chat Preferences</div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={chatUnreadBadge}
                    onChange={(e) => setChatUnreadBadge(e.target.checked)}
                    className="w-4 h-4 accent-[#0D6BDE]"
                  />
                  <span>Show unread message badge on Chat sidebar icon</span>
                </label>
              </div>
            )}

            {tab === "account" && (
              <div className="space-y-4">
                <div>
                  <label className="block font-semibold mb-1.5">Host Display Name</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full h-9 px-3 rounded-[10px] border border-[#C1C6CE] text-[13.5px] focus:outline-none focus:border-[#0D6BDE]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1.5">Default Time Zone</label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full h-9 px-3 rounded-[10px] border border-[#C1C6CE] bg-white text-[13px] focus:outline-none focus:border-[#0D6BDE]"
                  >
                    {TIMEZONE_OPTIONS.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="text-[12px] text-[#5E6670]">
                  Personal Meeting ID: <strong className="font-mono text-[#222325]">{user?.formatted_pmi || "842 519 3041"}</strong>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-3 border-t border-[#EFF2F6]">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-[12px] bg-[#F1F4F6] text-[#0D6BDE] text-[13.5px] font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="h-9 px-5 rounded-[12px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[13.5px] font-semibold"
          >
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
