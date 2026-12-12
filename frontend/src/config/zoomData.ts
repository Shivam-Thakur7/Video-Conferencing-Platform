import type { MeetingSettings } from "@/types/zoom";

export type DashboardTabId = "home" | "meetings" | "notes" | "settings";
export type MeetActionId = "join" | "host" | "schedule" | "pmi";
export type TileActionId = "new" | "join" | "schedule" | "share";

export interface NavItemConfig {
  id: DashboardTabId;
  label: string;
  badge?: string;
}

export const PRIMARY_NAV_ITEMS: NavItemConfig[] = [
  { id: "home", label: "Home" },
  { id: "meetings", label: "Meetings" },
  { id: "notes", label: "My Notes", badge: "AI" },
  { id: "settings", label: "Settings" },
];

export interface MeetDropdownItem {
  id: MeetActionId;
  label: string;
  description: string;
}

export const MEET_DROPDOWN_ACTIONS: MeetDropdownItem[] = [
  {
    id: "join",
    label: "Join a meeting",
    description: "Join with a Meeting ID or invite link",
  },
  {
    id: "host",
    label: "Host a meeting",
    description: "Start an instant meeting room right now",
  },
  {
    id: "schedule",
    label: "Schedule a meeting",
    description: "Plan ahead with date, time & invite",
  },
  {
    id: "pmi",
    label: "Personal Meeting Room",
    description: "Launch your permanent PMI room",
  },
];

export interface ActionTileConfig {
  id: TileActionId;
  label: string;
  sublabel: string;
  variant: "orange" | "blue";
}

export const WORKPLACE_ACTION_TILES: ActionTileConfig[] = [
  {
    id: "new",
    label: "New Meeting",
    sublabel: "Start instant room",
    variant: "orange",
  },
  {
    id: "join",
    label: "Join",
    sublabel: "ID or invite link",
    variant: "blue",
  },
  {
    id: "schedule",
    label: "Schedule",
    sublabel: "Plan a meeting",
    variant: "blue",
  },
  {
    id: "share",
    label: "Share Screen",
    sublabel: "Present in room",
    variant: "blue",
  },
];

export const DURATION_OPTIONS = [
  { value: 15, label: "15 minutes" },
  { value: 30, label: "30 minutes" },
  { value: 45, label: "45 minutes" },
  { value: 60, label: "1 hour" },
  { value: 90, label: "1 hr 30 min" },
  { value: 120, label: "2 hours" },
];

export const TIMEZONE_OPTIONS = [
  "Asia/Kolkata",
  "America/New_York",
  "America/Los_Angeles",
  "Europe/London",
  "Asia/Singapore",
  "UTC",
];

export const SCHEDULE_SETTINGS_TOGGLES: Array<{
  key: keyof MeetingSettings;
  label: string;
  hint: string;
}> = [
  {
    key: "host_video",
    label: "Host video on",
    hint: "Start meeting with host camera enabled",
  },
  {
    key: "participant_video",
    label: "Participant video on",
    hint: "Allow participants to join with camera on",
  },
  {
    key: "mute_upon_entry",
    label: "Mute participants upon entry",
    hint: "Automatically mute guests when they join",
  },
  {
    key: "waiting_room",
    label: "Waiting Room",
    hint: "Badge meetings requiring host awareness",
  },
];

export const MEETING_REACTIONS = ["👏", "👍", "❤️", "😂", "🎉", "😮"];

export const DEFAULT_MEETING_SETTINGS: MeetingSettings = {
  mute_upon_entry: false,
  waiting_room: false,
  host_video: true,
  participant_video: true,
  allow_chat: true,
  allow_screen_share: true,
};
