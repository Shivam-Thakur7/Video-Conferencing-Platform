"use client";

import React, { useEffect, useState } from "react";
import { Calendar, Clock, Shield } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import {
  DEFAULT_MEETING_SETTINGS,
  DURATION_OPTIONS,
  SCHEDULE_SETTINGS_TOGGLES,
  TIMEZONE_OPTIONS,
} from "@/config/zoomData";
import { api } from "@/lib/api";
import type { Meeting, MeetingSettings } from "@/types/zoom";

interface ScheduleModalProps {
  open: boolean;
  onClose: () => void;
  defaultHostName: string;
  defaultPmiFormatted: string;
  onScheduled: (meeting: Meeting) => void;
}

function getDefaultDateTimeLocal(): string {
  const d = new Date(Date.now() + 30 * 60 * 1000);
  d.setMinutes(Math.ceil(d.getMinutes() / 15) * 15, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function ScheduleModal({
  open,
  onClose,
  defaultHostName,
  defaultPmiFormatted,
  onScheduled,
}: ScheduleModalProps) {
  const [topic, setTopic] = useState(`${defaultHostName}'s Zoom Meeting`);
  const [agenda, setAgenda] = useState("");
  const [startLocal, setStartLocal] = useState("");
  const [duration, setDuration] = useState(30);
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [usePmi, setUsePmi] = useState(false);
  const [passcode, setPasscode] = useState("482910");
  const [isRecurring, setIsRecurring] = useState(false);
  const [settings, setSettings] = useState<MeetingSettings>({
    ...DEFAULT_MEETING_SETTINGS,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setTopic(`${defaultHostName}'s Zoom Meeting`);
      setAgenda("");
      setStartLocal(getDefaultDateTimeLocal());
      setDuration(30);
      setUsePmi(false);
      setIsRecurring(false);
      setPasscode(String(Math.floor(100000 + Math.random() * 899999)));
      setSettings({ ...DEFAULT_MEETING_SETTINGS });
      setError(null);
    }
  }, [open, defaultHostName]);

  const toggleSetting = (key: keyof MeetingSettings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError("Please enter a meeting topic.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const isoStart = new Date(startLocal).toISOString();
      const created = await api.createMeeting({
        topic: topic.trim(),
        agenda: agenda.trim() || undefined,
        meeting_type: isRecurring ? 3 : 2,
        start_time: isoStart,
        duration_minutes: duration,
        timezone,
        passcode: passcode.trim() || undefined,
        use_pmi: usePmi,
        settings,
      });
      onScheduled(created);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to schedule meeting.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Schedule Meeting"
      subtitle="Auto-generate a Meeting ID and shareable Zoom invite link"
      maxWidthClass="max-w-[540px]"
    >
      <form onSubmit={handleSubmit} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
        <div>
          <label
            htmlFor="schedule-topic"
            className="block text-[13px] font-medium text-[#222325] mb-1.5"
          >
            Topic
          </label>
          <input
            id="schedule-topic"
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Sprint Review & Demo"
            className="w-full h-[40px] px-3.5 rounded-[12px] border border-[#C1C6CE] text-[14px] text-[#222325] focus:outline-none focus:border-[#0D6BDE] focus:ring-2 focus:ring-[#0D6BDE]/20"
            required
          />
        </div>

        <div>
          <label
            htmlFor="schedule-agenda"
            className="block text-[13px] font-medium text-[#222325] mb-1.5"
          >
            Description / Agenda <span className="text-[#8B939E] font-normal">(optional)</span>
          </label>
          <textarea
            id="schedule-agenda"
            rows={2}
            value={agenda}
            onChange={(e) => setAgenda(e.target.value)}
            placeholder="Add meeting agenda or notes for attendees..."
            className="w-full px-3.5 py-2 rounded-[12px] border border-[#C1C6CE] text-[13px] text-[#222325] focus:outline-none focus:border-[#0D6BDE] focus:ring-2 focus:ring-[#0D6BDE]/20 resize-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="schedule-start"
              className="flex items-center gap-1.5 text-[13px] font-medium text-[#222325] mb-1.5"
            >
              <Calendar className="w-3.5 h-3.5 text-[#0B5CFF]" />
              Date & Time
            </label>
            <input
              id="schedule-start"
              type="datetime-local"
              value={startLocal}
              onChange={(e) => setStartLocal(e.target.value)}
              className="w-full h-[40px] px-3 rounded-[12px] border border-[#C1C6CE] text-[13px] text-[#222325] focus:outline-none focus:border-[#0D6BDE]"
              required
            />
          </div>
          <div>
            <label
              htmlFor="schedule-duration"
              className="flex items-center gap-1.5 text-[13px] font-medium text-[#222325] mb-1.5"
            >
              <Clock className="w-3.5 h-3.5 text-[#0B5CFF]" />
              Duration
            </label>
            <select
              id="schedule-duration"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full h-[40px] px-3 rounded-[12px] border border-[#C1C6CE] text-[13px] text-[#222325] bg-white focus:outline-none focus:border-[#0D6BDE]"
            >
              {DURATION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="schedule-timezone"
              className="block text-[13px] font-medium text-[#222325] mb-1.5"
            >
              Time Zone
            </label>
            <select
              id="schedule-timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full h-[40px] px-3 rounded-[12px] border border-[#C1C6CE] text-[13px] text-[#222325] bg-white focus:outline-none focus:border-[#0D6BDE]"
            >
              {TIMEZONE_OPTIONS.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="schedule-passcode"
              className="flex items-center gap-1.5 text-[13px] font-medium text-[#222325] mb-1.5"
            >
              <Shield className="w-3.5 h-3.5 text-[#0B5CFF]" />
              Passcode
            </label>
            <input
              id="schedule-passcode"
              type="text"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="w-full h-[40px] px-3.5 rounded-[12px] border border-[#C1C6CE] text-[13px] font-mono text-[#222325] focus:outline-none focus:border-[#0D6BDE]"
            />
          </div>
        </div>

        {/* Meeting ID Radio + Recurring */}
        <div className="rounded-xl bg-[#F4F6FA] border border-[#E2E6EC] p-3.5 space-y-2.5">
          <div className="text-[12px] font-semibold text-[#5E6670] uppercase tracking-wider">
            Meeting ID
          </div>
          <div className="flex flex-wrap gap-4 text-[13px]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="idMode"
                checked={!usePmi}
                onChange={() => setUsePmi(false)}
                className="text-[#0D6BDE]"
              />
              <span>Generate Automatically</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="idMode"
                checked={usePmi}
                onChange={() => setUsePmi(true)}
                className="text-[#0D6BDE]"
              />
              <span>Personal Meeting ID ({defaultPmiFormatted})</span>
            </label>
          </div>
          <label className="flex items-center gap-2 text-[13px] pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={isRecurring}
              onChange={(e) => setIsRecurring(e.target.checked)}
              className="rounded text-[#0D6BDE]"
            />
            <span>Recurring meeting</span>
          </label>
        </div>

        {/* Data-driven Meeting Options */}
        <div className="space-y-2">
          <div className="text-[12px] font-semibold text-[#5E6670] uppercase tracking-wider">
            Meeting Options
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {SCHEDULE_SETTINGS_TOGGLES.map((item) => (
              <label
                key={item.key}
                className="flex items-start gap-2.5 p-2.5 rounded-xl border border-[#E5E8EE] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={Boolean(settings[item.key])}
                  onChange={() => toggleSetting(item.key)}
                  className="mt-0.5 rounded text-[#0D6BDE]"
                />
                <span className="leading-tight">
                  <span className="block text-[13px] font-medium text-[#222325]">
                    {item.label}
                  </span>
                  <span className="block text-[11px] text-[#5E6670] mt-0.5">
                    {item.hint}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </div>

        {error && (
          <p className="text-[13px] text-[#B91C1C] bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#EFF2F6]">
          <button
            type="button"
            onClick={onClose}
            className="h-[38px] px-4 rounded-[12px] bg-[#F1F4F6] hover:bg-[#E5E9EE] text-[#0D6BDE] text-[14px] font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="h-[38px] px-5 rounded-[12px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[14px] font-semibold disabled:opacity-60"
          >
            {submitting ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
