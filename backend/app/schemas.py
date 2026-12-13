"""Pydantic v2 request and response schemas."""

from datetime import datetime
from pydantic import BaseModel, Field


class MeetingSettings(BaseModel):
    mute_upon_entry: bool = False
    waiting_room: bool = False
    host_video: bool = True
    participant_video: bool = True
    allow_chat: bool = True
    allow_screen_share: bool = True


class UserResponse(BaseModel):
    id: str
    email: str
    first_name: str
    last_name: str
    display_name: str
    avatar_initials: str
    avatar_color: str
    pmi: str
    formatted_pmi: str
    account_type: str
    timezone: str


class UserUpdate(BaseModel):
    first_name: str | None = Field(default=None, min_length=1, max_length=100)
    last_name: str | None = Field(default=None, min_length=1, max_length=100)
    display_name: str | None = Field(default=None, min_length=1, max_length=150)
    timezone: str | None = Field(default=None, min_length=1, max_length=64)


class AuthSignupRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=255)
    password: str = Field(..., min_length=6, max_length=128)
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(default="", max_length=100)
    timezone: str = Field(default="Asia/Kolkata", max_length=64)


class AuthLoginRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=255)
    password: str = Field(..., min_length=1, max_length=128)


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class MeetingCreate(BaseModel):
    topic: str = Field(default="Zoom Meeting", min_length=1, max_length=255)
    agenda: str | None = Field(default=None, max_length=2000)
    meeting_type: int = Field(default=2, ge=1, le=3)  # 1=Instant, 2=Scheduled, 3=Recurring
    start_time: datetime | None = None
    duration_minutes: int = Field(default=30, ge=5, le=480)
    timezone: str = Field(default="Asia/Kolkata", max_length=64)
    passcode: str | None = Field(default=None, max_length=16)
    use_pmi: bool = False
    settings: MeetingSettings = Field(default_factory=MeetingSettings)


class MeetingUpdate(BaseModel):
    topic: str | None = Field(default=None, min_length=1, max_length=255)
    agenda: str | None = Field(default=None, max_length=2000)
    start_time: datetime | None = None
    duration_minutes: int | None = Field(default=None, ge=5, le=480)
    passcode: str | None = Field(default=None, max_length=16)
    settings: MeetingSettings | None = None


class ParticipantResponse(BaseModel):
    id: str
    meeting_id: str
    user_id: str | None
    display_name: str
    role: str
    is_muted: bool
    is_video_on: bool
    is_hand_raised: bool
    is_screen_sharing: bool
    status: str
    joined_at: datetime
    left_at: datetime | None
    duration_seconds: int


class MessageResponse(BaseModel):
    id: str
    meeting_id: str
    participant_id: str | None
    sender_name: str
    message_text: str
    created_at: datetime


class MeetingResponse(BaseModel):
    id: str
    meeting_number: str
    formatted_meeting_number: str
    host_id: str
    host_name: str
    topic: str
    agenda: str | None
    meeting_type: int
    status: str
    start_time: datetime
    duration_minutes: int
    timezone: str
    passcode: str
    invite_path: str
    settings: MeetingSettings
    participant_count: int
    active_participant_count: int
    started_at: datetime | None
    ended_at: datetime | None
    created_at: datetime


class MeetingDetailResponse(MeetingResponse):
    participants: list[ParticipantResponse]
    messages: list[MessageResponse]


class MeetingValidationResponse(BaseModel):
    valid: bool
    reason: str | None = None
    meeting: MeetingResponse | None = None


class JoinMeetingRequest(BaseModel):
    display_name: str = Field(min_length=1, max_length=150)
    passcode: str | None = Field(default=None, max_length=16)
    is_muted: bool = False
    is_video_on: bool = True
    is_host: bool = False


class LeaveMeetingRequest(BaseModel):
    participant_id: str


class DashboardSummaryResponse(BaseModel):
    user: UserResponse
    live_meetings: list[MeetingResponse]
    upcoming_meetings: list[MeetingResponse]
    recent_meetings: list[MeetingResponse]
