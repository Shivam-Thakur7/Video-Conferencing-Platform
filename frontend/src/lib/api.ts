import type {
  DashboardData,
  Meeting,
  MeetingDetail,
  MeetingSettings,
  MeetingValidation,
  Participant,
  User,
} from "@/types/zoom";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");
const AUTH_TOKEN_KEY = "zoom_auth_token";

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (token) window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    else window.localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getAuthToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      if (err?.detail) msg = typeof err.detail === "string" ? err.detail : JSON.stringify(err.detail);
    } catch {
      // ignore non-json errors
    }
    throw new Error(msg);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export function extractMeetingNumber(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.includes("/")) {
    const parts = trimmed.split("?")[0].split("/").filter(Boolean);
    for (let i = parts.length - 1; i >= 0; i--) {
      const digits = parts[i].replace(/\D/g, "");
      if (digits.length >= 9 && digits.length <= 11) {
        return digits;
      }
    }
  }
  return trimmed.replace(/\D/g, "");
}

export function buildInviteUrl(meeting: Pick<Meeting, "meeting_number" | "passcode">): string {
  const origin =
    typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  return `${origin}/meeting/${meeting.meeting_number}?pwd=${encodeURIComponent(meeting.passcode)}`;
}

export function formatZoomInvitation(meeting: Meeting): string {
  const url = buildInviteUrl(meeting);
  const when = new Date(meeting.start_time).toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
  return [
    `${meeting.host_name} is inviting you to a scheduled Zoom meeting.`,
    "",
    `Topic: ${meeting.topic}`,
    `Time: ${when} (${meeting.timezone})`,
    "",
    `Join Zoom Meeting`,
    url,
    "",
    `Meeting ID: ${meeting.formatted_meeting_number}`,
    `Passcode: ${meeting.passcode}`,
  ].join("\n");
}

export function getWsUrl(meetingNumber: string, participantId: string): string {
  const wsBase = API_BASE.replace(/^http/, "ws");
  return `${wsBase}/ws/meetings/${meetingNumber}?participant_id=${encodeURIComponent(participantId)}`;
}

export const api = {
  getDashboard: () => request<DashboardData>("/api/meetings/dashboard"),

  listMeetings: (status = "all", q?: string) => {
    const params = new URLSearchParams({ status });
    if (q) params.set("q", q);
    return request<Meeting[]>(`/api/meetings?${params.toString()}`);
  },

  createMeeting: (payload: {
    topic: string;
    agenda?: string;
    meeting_type: 1 | 2 | 3;
    start_time?: string;
    duration_minutes?: number;
    timezone?: string;
    passcode?: string;
    use_pmi?: boolean;
    settings?: Partial<MeetingSettings>;
  }) =>
    request<Meeting>("/api/meetings", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  validateMeeting: (identifier: string) =>
    request<MeetingValidation>(
      `/api/meetings/validate?identifier=${encodeURIComponent(identifier)}`
    ),

  getMeetingDetail: (meetingNumber: string) =>
    request<MeetingDetail>(`/api/meetings/${encodeURIComponent(meetingNumber)}`),

  updateMeeting: (
    meetingNumber: string,
    payload: {
      topic?: string;
      agenda?: string;
      start_time?: string;
      duration_minutes?: number;
      passcode?: string;
      settings?: Partial<MeetingSettings>;
    }
  ) =>
    request<Meeting>(`/api/meetings/${encodeURIComponent(meetingNumber)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  startMeeting: (meetingNumber: string) =>
    request<Meeting>(`/api/meetings/${encodeURIComponent(meetingNumber)}/start`, {
      method: "POST",
    }),

  endMeeting: (meetingNumber: string) =>
    request<Meeting>(`/api/meetings/${encodeURIComponent(meetingNumber)}/end`, {
      method: "POST",
    }),

  deleteMeeting: (meetingNumber: string) =>
    request<void>(`/api/meetings/${encodeURIComponent(meetingNumber)}`, {
      method: "DELETE",
    }),

  joinMeeting: (
    meetingNumber: string,
    payload: {
      display_name: string;
      is_muted: boolean;
      is_video_on: boolean;
      is_host: boolean;
      passcode?: string;
    }
  ) =>
    request<Participant>(`/api/meetings/${encodeURIComponent(meetingNumber)}/join`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  leaveMeeting: (meetingNumber: string, participantId: string) =>
    request<Participant>(`/api/meetings/${encodeURIComponent(meetingNumber)}/leave`, {
      method: "POST",
      body: JSON.stringify({ participant_id: participantId }),
    }),

  muteAll: (meetingNumber: string) =>
    request<Participant[]>(`/api/meetings/${encodeURIComponent(meetingNumber)}/mute-all`, {
      method: "POST",
    }),

  removeParticipant: (meetingNumber: string, participantId: string) =>
    request<Participant>(
      `/api/meetings/${encodeURIComponent(meetingNumber)}/participants/${encodeURIComponent(
        participantId
      )}/remove`,
      { method: "POST" }
    ),

  updateMe: (payload: {
    first_name?: string;
    last_name?: string;
    display_name?: string;
    timezone?: string;
  }) =>
    request<User>("/api/users/me", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  signup: async (payload: {
    email: string;
    password: string;
    first_name: string;
    last_name?: string;
    timezone?: string;
  }) => {
    const res = await request<{ access_token: string; token_type: string; user: User }>(
      "/api/auth/signup",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
    setAuthToken(res.access_token);
    return res;
  },

  login: async (payload: { email: string; password: string }) => {
    const res = await request<{ access_token: string; token_type: string; user: User }>(
      "/api/auth/login",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
    setAuthToken(res.access_token);
    return res;
  },

  logout: () => {
    setAuthToken(null);
  },
};
