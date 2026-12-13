export interface HostControls {
  waiting_room: boolean;
  lock_meeting: boolean;
  allow_unmute: boolean;
  allow_video: boolean;
  allow_chat: boolean;
  allow_rename: boolean;
}

export interface MeetingSettings {
  mute_upon_entry: boolean;
  waiting_room: boolean;
  host_video: boolean;
  participant_video: boolean;
  allow_chat: boolean;
  allow_screen_share: boolean;
}

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  display_name: string;
  avatar_initials: string;
  avatar_color: string;
  pmi: string;
  formatted_pmi: string;
  account_type: string;
  timezone: string;
}

export interface Participant {
  id: string;
  meeting_id: string;
  user_id: string | null;
  display_name: string;
  role: "host" | "participant";
  is_muted: boolean;
  is_video_on: boolean;
  is_hand_raised: boolean;
  is_screen_sharing: boolean;
  status: "joined" | "left" | "removed";
  joined_at: string;
  left_at: string | null;
  duration_seconds: number;
}

export interface ChatMessage {
  id: string;
  meeting_id: string;
  participant_id: string | null;
  sender_name: string;
  message_text: string;
  created_at: string;
}

export interface Meeting {
  id: string;
  meeting_number: string;
  formatted_meeting_number: string;
  host_id: string;
  host_name: string;
  topic: string;
  agenda: string | null;
  meeting_type: 1 | 2 | 3;
  status: "scheduled" | "live" | "ended";
  start_time: string;
  duration_minutes: number;
  timezone: string;
  passcode: string;
  invite_path: string;
  settings: MeetingSettings;
  participant_count: number;
  active_participant_count: number;
  started_at: string | null;
  ended_at: string | null;
  created_at: string;
}

export interface MeetingDetail extends Meeting {
  participants: Participant[];
  messages: ChatMessage[];
}

export interface MeetingValidation {
  valid: boolean;
  reason?: string | null;
  meeting?: Meeting | null;
}

export interface DashboardData {
  user: User;
  live_meetings: Meeting[];
  upcoming_meetings: Meeting[];
  recent_meetings: Meeting[];
}
