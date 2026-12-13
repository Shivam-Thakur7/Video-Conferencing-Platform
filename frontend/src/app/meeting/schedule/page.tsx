"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ExternalLink,
  FileText,
  Info,
  Monitor,
} from "lucide-react";
import { ZoomPortalLayout } from "@/components/portal/ZoomPortalLayout";
import {
  DEFAULT_MEETING_SETTINGS,
  TIMEZONE_OPTIONS,
} from "@/config/zoomData";
import { api } from "@/lib/api";
import type { MeetingSettings, User } from "@/types/zoom";

const TIME_OPTIONS = [
  "12:00",
  "12:30",
  "1:00",
  "1:30",
  "2:00",
  "2:30",
  "3:00",
  "3:30",
  "4:00",
  "4:30",
  "5:00",
  "5:30",
  "6:00",
  "6:30",
  "7:00",
  "7:30",
  "8:00",
  "8:30",
  "9:00",
  "9:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
];
const HOUR_OPTIONS = [0, 1, 2, 3, 4, 5, 6];
const MINUTE_OPTIONS = [0, 15, 30, 40, 45];
const RECURRENCE_OPTIONS = ["Daily", "Weekly", "Monthly", "No Fixed Time"];

function getInitialDateTime() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function to24Hour(time12: string, unit: "AM" | "PM"): string {
  const [hStr, mStr] = time12.split(":");
  let h = Number(hStr);
  if (unit === "PM" && h !== 12) h += 12;
  if (unit === "AM" && h === 12) h = 0;
  return `${String(h).padStart(2, "0")}:${mStr}`;
}

function ScheduleMeetingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editMeetingNumber = searchParams.get("edit");
  const templateTopic = searchParams.get("topic");
  const [user, setUser] = useState<User | null>(null);

  // Form state matching live zoom.us/meeting/schedule
  const [topic, setTopic] = useState(templateTopic || "My Meeting");
  const [showDesc, setShowDesc] = useState(false);
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("11:00");
  const [startUnit, setStartUnit] = useState<"AM" | "PM">("AM");
  const [durationHours, setDurationHours] = useState(0);
  const [durationMinutes, setDurationMinutes] = useState(40);
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrence, setRecurrence] = useState("Weekly");
  const [repeatEvery, setRepeatEvery] = useState(1);
  const [invitees, setInvitees] = useState("");
  const [usePmi, setUsePmi] = useState(false);
  const [template, setTemplate] = useState("");
  const [passcode, setPasscode] = useState("G96NeX");
  const [autoZoomAi, setAutoZoomAi] = useState(false);
  const [autoQuestions, setAutoQuestions] = useState(false);
  const [autoSummary, setAutoSummary] = useState(false);
  const [allowMyNotes, setAllowMyNotes] = useState(true);
  const [myNotesScope, setMyNotesScope] = useState<"org" | "all">("all");
  const [allowMeetingChat, setAllowMeetingChat] = useState(true);
  const [showOptions, setShowOptions] = useState(false);
  const [joinBeforeHost, setJoinBeforeHost] = useState(true);
  const [autoRecord, setAutoRecord] = useState(false);
  const [geoBlock, setGeoBlock] = useState(false);
  const [interpretation, setInterpretation] = useState(false);
  const [settings, setSettings] = useState<MeetingSettings>({
    ...DEFAULT_MEETING_SETTINGS,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDate(getInitialDateTime());
    if (!editMeetingNumber) {
      const nextSlot = new Date(Date.now() + 60 * 60 * 1000);
      let h = nextSlot.getHours();
      const unit: "AM" | "PM" = h >= 12 ? "PM" : "AM";
      h = h % 12 || 12;
      const mins = nextSlot.getMinutes() >= 30 ? "30" : "00";
      setStartTime(`${h}:${mins}`);
      setStartUnit(unit);
    }
    api
      .getDashboard()
      .then((d) => {
        setUser(d.user);
        if (d.user.timezone) setTimezone(d.user.timezone);
      })
      .catch(() => {});
  }, [editMeetingNumber]);

  useEffect(() => {
    if (!editMeetingNumber) return;
    api
      .getMeetingDetail(editMeetingNumber)
      .then((detail) => {
        setTopic(detail.topic);
        if (detail.agenda) {
          setDescription(detail.agenda);
          setShowDesc(true);
        }
        const dt = new Date(detail.start_time);
        const pad = (n: number) => String(n).padStart(2, "0");
        setDate(`${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`);
        let h = dt.getHours();
        const unit: "AM" | "PM" = h >= 12 ? "PM" : "AM";
        h = h % 12 || 12;
        const m = dt.getMinutes() >= 30 ? "30" : "00";
        setStartTime(`${h}:${m}`);
        setStartUnit(unit);
        setDurationHours(Math.floor(detail.duration_minutes / 60));
        setDurationMinutes(detail.duration_minutes % 60);
        setPasscode(detail.passcode);
        if (detail.settings) setSettings(detail.settings);
      })
      .catch(() => {});
  }, [editMeetingNumber]);

  const totalMinutes = useMemo(() => {
    const total = durationHours * 60 + durationMinutes;
    return total > 0 ? total : 40;
  }, [durationHours, durationMinutes]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!topic.trim()) {
      setError("Please enter a meeting topic.");
      return;
    }

    setSubmitting(true);
    try {
      const time24 = to24Hour(startTime, startUnit);
      const startIso = date
        ? new Date(`${date}T${time24}`).toISOString()
        : new Date(Date.now() + 30 * 60 * 1000).toISOString();
      const saved = editMeetingNumber
        ? await api.updateMeeting(editMeetingNumber, {
            topic: topic.trim(),
            agenda: description.trim() || undefined,
            start_time: startIso,
            duration_minutes: totalMinutes,
            passcode: passcode.trim() || undefined,
            settings,
          })
        : await api.createMeeting({
            topic: topic.trim(),
            agenda: description.trim() || undefined,
            meeting_type: isRecurring ? 3 : 2,
            start_time: startIso,
            duration_minutes: totalMinutes,
            timezone,
            passcode: passcode.trim() || undefined,
            use_pmi: usePmi,
            settings,
          });
      router.push(`/meetings/${saved.meeting_number}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to schedule meeting."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ZoomPortalLayout user={user} activeItem="Meetings">
      <Link
        href="/meetings"
        className="inline-flex items-center gap-1 text-[14px] text-[#0D6BDE] hover:underline"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Back to Meetings</span>
      </Link>

      <form onSubmit={handleSubmit} className="mt-5 pb-12">
        <h1 className="text-[20px] leading-[22px] font-semibold text-[#222325] mb-8">
          {editMeetingNumber ? "Edit Meeting" : "Schedule Meeting"}
        </h1>

              <div className="space-y-6">
                {/* 1. Topic */}
                <FormRow label="Topic" required>
                  <div className="flex flex-col items-start gap-2.5">
                    <input
                      id="sched-topic"
                      type="text"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="block w-full max-w-[490px] h-[32px] px-[11px] rounded-[12px] border border-[#C1C6CE] text-[14px] text-[#222325] focus:outline-none focus:border-[#0D6BDE]"
                      required
                    />
                    {!showDesc ? (
                      <button
                        type="button"
                        onClick={() => setShowDesc(true)}
                        className="text-[14px] leading-[18px] text-[#0D6BDE] hover:underline font-normal"
                      >
                        + Add Description
                      </button>
                    ) : (
                      <textarea
                        rows={3}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Add Description"
                        className="block w-full max-w-[490px] px-[11px] py-2 rounded-[12px] border border-[#C1C6CE] text-[14px] text-[#222325] placeholder:text-[#8E95A0] focus:outline-none focus:border-[#0D6BDE] resize-y"
                      />
                    )}
                  </div>
                </FormRow>

                {/* 2. When */}
                <FormRow label="When">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        id="sched-date"
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-[180px] h-[32px] px-2.5 rounded-[12px] border border-[#C1C6CE] text-[14px] focus:outline-none focus:border-[#0D6BDE]"
                      />
                      <select
                        aria-label="Select start time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-[120px] h-[32px] px-2.5 rounded-[12px] border border-[#C1C6CE] bg-white text-[14px] focus:outline-none focus:border-[#0D6BDE]"
                      >
                        {TIME_OPTIONS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Select start time unit"
                        value={startUnit}
                        onChange={(e) =>
                          setStartUnit(e.target.value as "AM" | "PM")
                        }
                        className="w-[82px] h-[32px] px-2.5 rounded-[12px] border border-[#C1C6CE] bg-white text-[14px] focus:outline-none focus:border-[#0D6BDE]"
                      >
                        <option value="AM">AM</option>
                        <option value="PM">PM</option>
                      </select>
                    </div>
                    <div className="inline-flex flex-wrap items-center gap-3 px-3 py-1.5 rounded-[10px] bg-[#F5F7FA] text-[12.5px] text-[#4E5560] max-w-[490px] w-full justify-between">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#5E6670]" />
                        Let your invitee pick a time instead.
                      </span>
                      <button
                        type="button"
                        className="text-[#0D6BDE] hover:underline font-medium inline-flex items-center gap-1"
                      >
                        Share booking link
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </FormRow>

                {/* 3. Duration + Basic Plan Warning Banner */}
                <FormRow label="Duration">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-[14px]">
                      <select
                        aria-label="Duration hours"
                        value={durationHours}
                        onChange={(e) => setDurationHours(Number(e.target.value))}
                        className="w-[100px] h-[32px] px-2.5 rounded-[12px] border border-[#C1C6CE] bg-white focus:outline-none focus:border-[#0D6BDE]"
                      >
                        {HOUR_OPTIONS.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                      <span className="text-[#454C58] mr-2">hr</span>
                      <select
                        aria-label="Duration minutes"
                        value={durationMinutes}
                        onChange={(e) =>
                          setDurationMinutes(Number(e.target.value))
                        }
                        className="w-[100px] h-[32px] px-2.5 rounded-[12px] border border-[#C1C6CE] bg-white focus:outline-none focus:border-[#0D6BDE]"
                      >
                        {MINUTE_OPTIONS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                      <span className="text-[#454C58]">min</span>
                    </div>

                    <div className="max-w-[810px] rounded-[12px] bg-[#FFF9F2] border border-[#E1BD93] p-4 flex items-start gap-2.5 text-[14px] leading-[20px] text-[#222325]">
                      <AlertTriangle className="w-4 h-4 text-[#B76E00] shrink-0 mt-0.5" />
                      <div>
                        You can schedule meetings for up to 40 minutes each with
                        your current Basic plan. Need more time?{" "}
                        <Link
                          href="/#cta"
                          className="text-[#0D6BDE] hover:underline font-medium"
                        >
                          Upgrade to Zoom Workplace Pro
                        </Link>
                      </div>
                    </div>
                  </div>
                </FormRow>

                {/* 4. Time Zone */}
                <FormRow label="Time Zone">
                  <select
                    id="sched-tz"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full max-w-[490px] h-[32px] px-2.5 rounded-[12px] border border-[#C1C6CE] bg-white text-[14px] focus:outline-none focus:border-[#0D6BDE]"
                  >
                    {TIMEZONE_OPTIONS.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </select>
                </FormRow>

                {/* 5. Recurring meeting */}
                <FormRow label="">
                  <div className="space-y-2.5">
                    <label className="inline-flex items-center gap-2 text-[14px] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={isRecurring}
                        onChange={(e) => setIsRecurring(e.target.checked)}
                        className="w-4 h-4 accent-[#0D6BDE] rounded"
                      />
                      <span>Recurring meeting</span>
                    </label>
                    {isRecurring && (
                      <div className="max-w-[490px] rounded-[12px] bg-[#F7F7FA] border border-[#E2E6EC] p-3.5 grid sm:grid-cols-2 gap-3 text-[13px]">
                        <div>
                          <label className="block text-[#5E6670] mb-1">
                            Recurrence
                          </label>
                          <select
                            value={recurrence}
                            onChange={(e) => setRecurrence(e.target.value)}
                            className="w-full h-[32px] px-2.5 rounded-[10px] border border-[#C1C6CE] bg-white"
                          >
                            {RECURRENCE_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                        {recurrence !== "No Fixed Time" && (
                          <div>
                            <label className="block text-[#5E6670] mb-1">
                              Repeat every
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={15}
                              value={repeatEvery}
                              onChange={(e) =>
                                setRepeatEvery(Number(e.target.value) || 1)
                              }
                              className="w-full h-[32px] px-2.5 rounded-[10px] border border-[#C1C6CE] bg-white"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </FormRow>

                {/* 6. Invitees + Calendar Warning Banner */}
                <FormRow label="Invitees">
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={invitees}
                      onChange={(e) => setInvitees(e.target.value)}
                      placeholder="Enter user names or email addresses"
                      className="w-full max-w-[490px] h-[32px] px-[11px] rounded-[12px] border border-[#C1C6CE] text-[14px] placeholder:text-[#8E95A0] focus:outline-none focus:border-[#0D6BDE]"
                    />
                    <div className="max-w-[810px] rounded-[12px] bg-[#FFF9F2] border border-[#E1BD93] p-4 flex items-start gap-2.5 text-[14px] leading-[20px] text-[#222325]">
                      <AlertTriangle className="w-4 h-4 text-[#B76E00] shrink-0 mt-0.5" />
                      <div>
                        Participants won&apos;t receive this meeting invite until
                        your calendar is connected.{" "}
                        <button
                          type="button"
                          className="text-[#0D6BDE] hover:underline font-medium"
                        >
                          Connect calendar
                        </button>
                      </div>
                    </div>
                  </div>
                </FormRow>

                {/* 7. Meeting ID */}
                <FormRow label="Meeting ID">
                  <div className="flex flex-wrap gap-6 text-[14px]">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="meetingIdMode"
                        checked={!usePmi}
                        onChange={() => setUsePmi(false)}
                        className="accent-[#0D6BDE]"
                      />
                      <span>Generate Automatically</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="meetingIdMode"
                        checked={usePmi}
                        onChange={() => setUsePmi(true)}
                        className="accent-[#0D6BDE]"
                      />
                      <span>
                        Personal Meeting ID{" "}
                        <span className="text-[#4E5560]">
                          {user?.formatted_pmi || "842 519 3041"}
                        </span>
                      </span>
                    </label>
                  </div>
                </FormRow>

                {/* 8. Template */}
                <FormRow label="Template">
                  <select
                    aria-label="Template"
                    value={template}
                    onChange={(e) => setTemplate(e.target.value)}
                    className="w-full max-w-[490px] h-[32px] px-2.5 rounded-[12px] border border-[#C1C6CE] bg-white text-[14px] text-[#5E6670] focus:outline-none focus:border-[#0D6BDE]"
                  >
                    <option value="">Select a template</option>
                    <option value="weekly_sync">Weekly Team Sync</option>
                    <option value="client_demo">Client Demo &amp; Q&amp;A</option>
                  </select>
                </FormRow>

                {/* 9. Whiteboard */}
                <FormRow
                  label={
                    <span className="inline-flex items-center gap-1">
                      Whiteboard
                      <Info className="w-3.5 h-3.5 text-[#7B818C]" />
                    </span>
                  }
                >
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 h-[30px] px-3 rounded-[8px] bg-[#EBF3FF] hover:bg-[#DCEAFF] text-[#0D6BDE] text-[13px] font-medium"
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    Add Whiteboard
                  </button>
                </FormRow>

                {/* 10. Docs */}
                <FormRow label="Docs">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 h-[30px] px-3 rounded-[8px] bg-[#EBF3FF] hover:bg-[#DCEAFF] text-[#0D6BDE] text-[13px] font-medium"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Add Docs
                  </button>
                </FormRow>

                {/* 11. Security */}
                <FormRow label="Security">
                  <div className="space-y-3 text-[14px]">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-2 text-[#7B818C]">
                          <input
                            type="checkbox"
                            checked
                            disabled
                            className="w-4 h-4 accent-[#94B9F2]"
                          />
                          <span>Passcode</span>
                        </label>
                        <input
                          type="text"
                          aria-label="Passcode"
                          value={passcode}
                          onChange={(e) => setPasscode(e.target.value)}
                          className="w-[155px] h-[32px] px-[11px] rounded-[12px] border border-[#C1C6CE] text-[14px] focus:outline-none focus:border-[#0D6BDE]"
                        />
                      </div>
                      <p className="text-[12.5px] text-[#6E7680] mt-1 pl-6">
                        Only users who have the invite link or passcode can join
                        the meeting
                      </p>
                    </div>
                    <div>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.waiting_room}
                          onChange={() =>
                            setSettings((s) => ({
                              ...s,
                              waiting_room: !s.waiting_room,
                            }))
                          }
                          className="w-4 h-4 accent-[#0D6BDE]"
                        />
                        <span>Waiting Room</span>
                      </label>
                      <p className="text-[12.5px] text-[#6E7680] mt-1 pl-6">
                        Only users admitted by the host can join the meeting
                      </p>
                    </div>
                  </div>
                </FormRow>

                <hr className="border-[#ECEEF2]" />

                {/* 12. Zoom AI */}
                <FormRow label="Zoom AI">
                  <div className="space-y-2.5 text-[14px]">
                    <div className="font-semibold text-[#222325]">Zoom AI</div>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoZoomAi}
                        onChange={(e) => {
                          const v = e.target.checked;
                          setAutoZoomAi(v);
                          setAutoQuestions(v);
                          setAutoSummary(v);
                        }}
                        className="w-4 h-4 accent-[#0D6BDE]"
                      />
                      <span>Automatically start Zoom AI</span>
                      <Info className="w-3.5 h-3.5 text-[#7B818C]" />
                    </label>
                    <div className="pl-6 space-y-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={autoQuestions}
                          onChange={(e) => setAutoQuestions(e.target.checked)}
                          className="w-4 h-4 accent-[#0D6BDE]"
                        />
                        <span>Automatically start meeting questions</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={autoSummary}
                          onChange={(e) => setAutoSummary(e.target.checked)}
                          className="w-4 h-4 accent-[#0D6BDE]"
                        />
                        <span>Automatically start meeting summary</span>
                      </label>
                    </div>
                    <p className="text-[13px] text-[#4E5560]">
                      <button
                        type="button"
                        className="text-[#0D6BDE] hover:underline"
                      >
                        Enable and auto-start
                      </button>{" "}
                      summaries and questions for this and all future meetings.
                    </p>
                  </div>
                </FormRow>

                {/* 13. Workflow */}
                <FormRow label="Workflow">
                  <button
                    type="button"
                    className="text-[14px] text-[#0D6BDE] hover:underline"
                  >
                    Attach workflow to this meeting
                  </button>
                </FormRow>

                {/* 14. My Notes */}
                <FormRow label="My Notes">
                  <div className="space-y-2 text-[14px]">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={allowMyNotes}
                        onChange={(e) => setAllowMyNotes(e.target.checked)}
                        className="w-4 h-4 accent-[#0D6BDE]"
                      />
                      <span>
                        Allow participants to transcribe meeting with My Notes
                      </span>
                    </label>
                    <div className="pl-6 space-y-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="notesScope"
                          checked={myNotesScope === "org"}
                          onChange={() => setMyNotesScope("org")}
                          className="accent-[#0D6BDE]"
                        />
                        <span>Only participants in your organization</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="notesScope"
                          checked={myNotesScope === "all"}
                          onChange={() => setMyNotesScope("all")}
                          className="accent-[#0D6BDE]"
                        />
                        <span>All participants</span>
                      </label>
                    </div>
                  </div>
                </FormRow>

                {/* 15. Meeting chat */}
                <FormRow label="Meeting chat">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-[14px]">
                    <input
                      type="checkbox"
                      checked={allowMeetingChat}
                      onChange={(e) => setAllowMeetingChat(e.target.checked)}
                      className="w-4 h-4 accent-[#0D6BDE]"
                    />
                    <span>
                      Allow users to access meeting chats before and after the
                      meeting
                    </span>
                  </label>
                </FormRow>

                {/* 16. Video */}
                <FormRow label="Video">
                  <div className="space-y-2.5 text-[14px]">
                    <div className="flex items-center gap-8">
                      <span className="w-24">Host</span>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="hostVideo"
                          checked={settings.host_video}
                          onChange={() =>
                            setSettings((s) => ({ ...s, host_video: true }))
                          }
                          className="accent-[#0D6BDE]"
                        />
                        on
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="hostVideo"
                          checked={!settings.host_video}
                          onChange={() =>
                            setSettings((s) => ({ ...s, host_video: false }))
                          }
                          className="accent-[#0D6BDE]"
                        />
                        off
                      </label>
                    </div>
                    <div className="flex items-center gap-8">
                      <span className="w-24">Participant</span>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="participantVideo"
                          checked={settings.participant_video}
                          onChange={() =>
                            setSettings((s) => ({
                              ...s,
                              participant_video: true,
                            }))
                          }
                          className="accent-[#0D6BDE]"
                        />
                        on
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="participantVideo"
                          checked={!settings.participant_video}
                          onChange={() =>
                            setSettings((s) => ({
                              ...s,
                              participant_video: false,
                            }))
                          }
                          className="accent-[#0D6BDE]"
                        />
                        off
                      </label>
                    </div>
                  </div>
                </FormRow>

                {/* 17. Options (Show / Hide collapsible) */}
                <FormRow label="Options">
                  <div className="space-y-2.5 text-[14px]">
                    <button
                      type="button"
                      onClick={() => setShowOptions((v) => !v)}
                      className="text-[14px] leading-[18px] text-[#0D6BDE] hover:underline font-normal"
                    >
                      {showOptions ? "Hide" : "Show"}
                    </button>
                    {showOptions && (
                      <div className="space-y-2.5 pt-1">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={joinBeforeHost}
                            onChange={(e) => setJoinBeforeHost(e.target.checked)}
                            className="w-4 h-4 accent-[#0D6BDE]"
                          />
                          <span>Allow participants to join anytime</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={settings.mute_upon_entry}
                            onChange={() =>
                              setSettings((s) => ({
                                ...s,
                                mute_upon_entry: !s.mute_upon_entry,
                              }))
                            }
                            className="w-4 h-4 accent-[#0D6BDE]"
                          />
                          <span>Mute participants upon entry</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={autoRecord}
                            onChange={(e) => setAutoRecord(e.target.checked)}
                            className="w-4 h-4 accent-[#0D6BDE]"
                          />
                          <span>
                            Automatically record meeting on the local computer
                          </span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={geoBlock}
                            onChange={(e) => setGeoBlock(e.target.checked)}
                            className="w-4 h-4 accent-[#0D6BDE]"
                          />
                          <span>
                            Approve or block entry to users from specific
                            regions/countries
                          </span>
                        </label>
                      </div>
                    )}
                  </div>
                </FormRow>

                {/* 18. Interpretation */}
                <FormRow label="Interpretation">
                  <label className="inline-flex items-start gap-2 cursor-pointer text-[14px]">
                    <input
                      type="checkbox"
                      checked={interpretation}
                      onChange={(e) => setInterpretation(e.target.checked)}
                      className="w-4 h-4 mt-0.5 accent-[#0D6BDE]"
                    />
                    <span>
                      Select sign language interpretation video channels below.
                      You can assign interpreters at any time.
                    </span>
                  </label>
                </FormRow>

                {error && (
                  <div className="sm:ml-[170px] max-w-[490px] flex items-start gap-2 p-3 rounded-[12px] bg-[#FFF2F5] border border-[#F6AAB8] text-[#B91C1C] text-[13px]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Sticky Bottom Save / Cancel Action Bar matching live Zoom */}
                <div className="sticky bottom-0 z-20 bg-white border-t border-[#ECEEF2] h-[80px] py-6 -mx-5 sm:-mx-8 px-5 sm:px-8 flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-[32px] min-w-[60px] px-[14px] rounded-[12px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[14px] font-medium disabled:opacity-60 transition-colors"
                  >
                    {submitting ? "Saving..." : "Save"}
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push("/meetings")}
                    className="h-[32px] min-w-[73px] px-[14px] rounded-[12px] bg-[#F1F4F6] hover:bg-[#E4E9EF] text-[#0D6BDE] text-[14px] font-normal inline-flex items-center justify-center transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
    </ZoomPortalLayout>
  );
}

export default function ScheduleMeetingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-[14px] text-[#5E6670]">
          Loading Schedule Meeting...
        </div>
      }
    >
      <ScheduleMeetingContent />
    </Suspense>
  );
}

function FormRow({
  label,
  required = false,
  children,
}: {
  label: React.ReactNode;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="grid sm:grid-cols-[170px_1fr] gap-2 sm:gap-0 items-start">
      <div className="text-[14px] leading-[20px] text-[#232333] sm:pt-1.5 sm:pr-4">
        {required && <span className="text-[#D63333] mr-1">*</span>}
        {label}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
