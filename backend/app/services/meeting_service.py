"""Business logic for Zoom meetings, validation, participants, and serialization."""

from datetime import datetime, timedelta, timezone
import json
import random
import re
from urllib.parse import urlparse

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.config import DEFAULT_USER_ID
from app.models import (
    Meeting,
    MeetingMessage,
    MeetingOccurrence,
    MeetingParticipant,
    User,
)
from app.schemas import (
    JoinMeetingRequest,
    MeetingCreate,
    MeetingDetailResponse,
    MeetingResponse,
    MeetingSettings,
    MeetingUpdate,
    MeetingValidationResponse,
    MessageResponse,
    ParticipantResponse,
    UserResponse,
)


def ensure_utc(dt: datetime | None) -> datetime | None:
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def format_meeting_number(num: str) -> str:
    digits = re.sub(r"\D", "", num)
    if len(digits) == 11:
        return f"{digits[:3]} {digits[3:7]} {digits[7:]}"
    if len(digits) == 10:
        return f"{digits[:3]} {digits[3:6]} {digits[6:]}"
    if len(digits) == 9:
        return f"{digits[:3]} {digits[3:6]} {digits[6:]}"
    return num


def normalize_meeting_number(raw: str) -> str:
    """Extract digits from a Meeting ID or an invite URL like /meeting/84729104821."""
    cleaned = (raw or "").strip()
    if "://" in cleaned or "/" in cleaned:
        parsed = urlparse(cleaned if "://" in cleaned else f"https://zoom.local/{cleaned.lstrip('/')}")
        segments = [seg for seg in parsed.path.split("/") if seg]
        for seg in reversed(segments):
            digits = re.sub(r"\D", "", seg)
            if 9 <= len(digits) <= 11:
                return digits
    return re.sub(r"\D", "", cleaned)


def generate_unique_meeting_number(db: Session) -> str:
    """Generate a unique 11-digit Zoom-style meeting number."""
    for _ in range(25):
        first_digit = random.choice(["8", "9"])
        rest = "".join(str(random.randint(0, 9)) for _ in range(10))
        candidate = f"{first_digit}{rest}"
        exists = db.scalar(select(Meeting.id).where(Meeting.meeting_number == candidate))
        if not exists:
            return candidate
    raise HTTPException(status_code=500, detail="Unable to allocate unique meeting ID")


def generate_passcode() -> str:
    return "".join(str(random.randint(0, 9)) for _ in range(6))


def serialize_user(user: User) -> UserResponse:
    return UserResponse(
        id=user.id,
        email=user.email,
        first_name=user.first_name,
        last_name=user.last_name,
        display_name=user.display_name,
        avatar_initials=user.avatar_initials,
        avatar_color=user.avatar_color,
        pmi=user.pmi,
        formatted_pmi=format_meeting_number(user.pmi),
        account_type=user.account_type,
        timezone=user.timezone,
    )


def serialize_participant(p: MeetingParticipant) -> ParticipantResponse:
    return ParticipantResponse(
        id=p.id,
        meeting_id=p.meeting_id,
        user_id=p.user_id,
        display_name=p.display_name,
        role=p.role,
        is_muted=p.is_muted,
        is_video_on=p.is_video_on,
        is_hand_raised=p.is_hand_raised,
        is_screen_sharing=p.is_screen_sharing,
        status=p.status,
        joined_at=ensure_utc(p.joined_at),
        left_at=ensure_utc(p.left_at),
        duration_seconds=p.duration_seconds,
    )


def serialize_message(m: MeetingMessage) -> MessageResponse:
    return MessageResponse(
        id=m.id,
        meeting_id=m.meeting_id,
        participant_id=m.participant_id,
        sender_name=m.sender_name,
        message_text=m.message_text,
        created_at=ensure_utc(m.created_at),
    )


def _parse_settings(raw: str | None) -> MeetingSettings:
    try:
        data = json.loads(raw or "{}")
        return MeetingSettings(**data)
    except Exception:
        return MeetingSettings()


def serialize_meeting(m: Meeting) -> MeetingResponse:
    participants = m.participants or []
    active_count = sum(1 for p in participants if p.status == "joined")
    return MeetingResponse(
        id=m.id,
        meeting_number=m.meeting_number,
        formatted_meeting_number=format_meeting_number(m.meeting_number),
        host_id=m.host_id,
        host_name=m.host.display_name if m.host else "Zoom Host",
        topic=m.topic,
        agenda=m.agenda,
        meeting_type=m.meeting_type,
        status=m.status,
        start_time=ensure_utc(m.start_time),
        duration_minutes=m.duration_minutes,
        timezone=m.timezone,
        passcode=m.passcode,
        invite_path=m.invite_path,
        settings=_parse_settings(m.settings_json),
        participant_count=len(participants),
        active_participant_count=active_count,
        started_at=ensure_utc(m.started_at),
        ended_at=ensure_utc(m.ended_at),
        created_at=ensure_utc(m.created_at),
    )


def get_default_user(db: Session) -> User:
    user = db.get(User, DEFAULT_USER_ID)
    if not user:
        raise HTTPException(status_code=404, detail="Default user not found")
    return user


def get_meeting_or_404(db: Session, identifier: str) -> Meeting:
    normalized = normalize_meeting_number(identifier)
    stmt = (
        select(Meeting)
        .options(
            joinedload(Meeting.host),
            joinedload(Meeting.participants),
            joinedload(Meeting.messages),
        )
        .where((Meeting.meeting_number == normalized) | (Meeting.id == identifier))
    )
    meeting = db.scalars(stmt).unique().first()
    if not meeting:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invalid meeting ID. Please check and try again.",
        )
    return meeting


def create_meeting(
    db: Session, payload: MeetingCreate, host_user: User | None = None
) -> MeetingResponse:
    host = host_user or get_default_user(db)
    now = datetime.now(timezone.utc)
    is_instant = payload.meeting_type == 1

    if payload.use_pmi:
        existing_pmi = db.scalars(
            select(Meeting)
            .options(joinedload(Meeting.host), joinedload(Meeting.participants))
            .where(Meeting.meeting_number == host.pmi)
        ).unique().first()
        if existing_pmi:
            existing_pmi.topic = payload.topic or f"{host.display_name}'s Personal Meeting Room"
            existing_pmi.agenda = payload.agenda
            existing_pmi.status = "live" if is_instant else "scheduled"
            existing_pmi.started_at = now if is_instant else existing_pmi.started_at
            existing_pmi.ended_at = None
            existing_pmi.settings_json = payload.settings.model_dump_json()
            db.commit()
            db.refresh(existing_pmi)
            return serialize_meeting(existing_pmi)

    meeting_number = host.pmi if payload.use_pmi else generate_unique_meeting_number(db)
    start_dt = now if is_instant else (ensure_utc(payload.start_time) or (now + timedelta(hours=1)))
    meeting_status = "live" if is_instant else "scheduled"

    meeting = Meeting(
        meeting_number=meeting_number,
        host_id=host.id,
        topic=payload.topic.strip(),
        agenda=payload.agenda.strip() if payload.agenda else None,
        meeting_type=payload.meeting_type,
        status=meeting_status,
        start_time=start_dt,
        duration_minutes=payload.duration_minutes,
        timezone=payload.timezone or host.timezone,
        passcode=(payload.passcode or generate_passcode()).strip(),
        invite_path=f"/meeting/{meeting_number}",
        settings_json=payload.settings.model_dump_json(),
        started_at=now if is_instant else None,
    )
    db.add(meeting)
    db.flush()

    occurrence = MeetingOccurrence(
        meeting_id=meeting.id,
        occurrence_start_time=start_dt,
        occurrence_end_time=start_dt + timedelta(minutes=payload.duration_minutes),
        status="live" if is_instant else "scheduled",
    )
    db.add(occurrence)
    db.commit()

    return serialize_meeting(get_meeting_or_404(db, meeting.meeting_number))


def list_meetings(
    db: Session, filter_status: str = "all", query: str | None = None
) -> list[MeetingResponse]:
    stmt = select(Meeting).options(joinedload(Meeting.host), joinedload(Meeting.participants))
    if filter_status == "upcoming":
        stmt = stmt.where(Meeting.status.in_(["scheduled", "live"]))
        stmt = stmt.order_by(Meeting.start_time.asc())
    elif filter_status == "recent":
        stmt = stmt.where(Meeting.status == "ended")
        stmt = stmt.order_by(Meeting.ended_at.desc(), Meeting.start_time.desc())
    elif filter_status == "live":
        stmt = stmt.where(Meeting.status == "live")
        stmt = stmt.order_by(Meeting.started_at.desc())
    else:
        stmt = stmt.order_by(Meeting.start_time.desc())

    meetings = db.scalars(stmt).unique().all()
    if query:
        q = query.strip().lower()
        q_digits = normalize_meeting_number(query)
        meetings = [
            m
            for m in meetings
            if q in m.topic.lower()
            or (m.agenda and q in m.agenda.lower())
            or (q_digits and q_digits in m.meeting_number)
        ]
    return [serialize_meeting(m) for m in meetings]


def validate_meeting(db: Session, identifier: str) -> MeetingValidationResponse:
    normalized = normalize_meeting_number(identifier)
    if not normalized or len(normalized) < 9:
        return MeetingValidationResponse(
            valid=False,
            reason="Please enter a valid 9 to 11 digit Meeting ID or invite link.",
        )

    stmt = (
        select(Meeting)
        .options(joinedload(Meeting.host), joinedload(Meeting.participants))
        .where(Meeting.meeting_number == normalized)
    )
    meeting = db.scalars(stmt).unique().first()
    if not meeting:
        return MeetingValidationResponse(
            valid=False,
            reason="Invalid meeting ID. Please check and try again.",
        )
    if meeting.status == "ended":
        return MeetingValidationResponse(
            valid=False,
            reason="This meeting has ended. The host can restart it from Recent Meetings.",
            meeting=serialize_meeting(meeting),
        )
    return MeetingValidationResponse(valid=True, meeting=serialize_meeting(meeting))


def get_meeting_detail(db: Session, identifier: str) -> MeetingDetailResponse:
    meeting = get_meeting_or_404(db, identifier)
    base = serialize_meeting(meeting)
    participants = sorted(meeting.participants, key=lambda p: p.joined_at)
    messages = sorted(meeting.messages, key=lambda msg: msg.created_at)
    return MeetingDetailResponse(
        **base.model_dump(),
        participants=[serialize_participant(p) for p in participants],
        messages=[serialize_message(msg) for msg in messages],
    )


def update_meeting(db: Session, identifier: str, payload: MeetingUpdate) -> MeetingResponse:
    meeting = get_meeting_or_404(db, identifier)
    if payload.topic is not None:
        meeting.topic = payload.topic.strip()
    if payload.agenda is not None:
        meeting.agenda = payload.agenda.strip()
    if payload.start_time is not None:
        meeting.start_time = ensure_utc(payload.start_time)
    if payload.duration_minutes is not None:
        meeting.duration_minutes = payload.duration_minutes
    if payload.passcode is not None:
        meeting.passcode = payload.passcode.strip()
    if payload.settings is not None:
        meeting.settings_json = payload.settings.model_dump_json()
    db.commit()
    return serialize_meeting(get_meeting_or_404(db, meeting.meeting_number))


def start_meeting(db: Session, identifier: str) -> MeetingResponse:
    meeting = get_meeting_or_404(db, identifier)
    now = datetime.now(timezone.utc)
    meeting.status = "live"
    meeting.started_at = now
    meeting.ended_at = None
    for occ in meeting.occurrences:
        occ.status = "live"
    db.commit()
    return serialize_meeting(get_meeting_or_404(db, meeting.meeting_number))


def end_meeting(db: Session, identifier: str) -> MeetingResponse:
    meeting = get_meeting_or_404(db, identifier)
    now = datetime.now(timezone.utc)
    meeting.status = "ended"
    meeting.ended_at = now
    for p in meeting.participants:
        if p.status == "joined":
            p.status = "left"
            p.left_at = now
            joined = ensure_utc(p.joined_at)
            p.duration_seconds = max(0, int((now - joined).total_seconds()))
    for occ in meeting.occurrences:
        occ.status = "completed"
    db.commit()
    return serialize_meeting(get_meeting_or_404(db, meeting.meeting_number))


def delete_meeting(db: Session, identifier: str) -> None:
    meeting = get_meeting_or_404(db, identifier)
    db.delete(meeting)
    db.commit()


def join_participant(
    db: Session, identifier: str, payload: JoinMeetingRequest
) -> ParticipantResponse:
    meeting = get_meeting_or_404(db, identifier)
    if meeting.status == "ended":
        raise HTTPException(status_code=400, detail="Meeting has already ended")

    now = datetime.now(timezone.utc)
    if meeting.status == "scheduled":
        meeting.status = "live"
        meeting.started_at = meeting.started_at or now

    settings = _parse_settings(meeting.settings_json)
    default_user = get_default_user(db)
    role = "host" if payload.is_host else "participant"
    initial_muted = payload.is_muted or (settings.mute_upon_entry and role != "host")

    participant = MeetingParticipant(
        meeting_id=meeting.id,
        user_id=default_user.id if payload.is_host else None,
        display_name=payload.display_name.strip(),
        role=role,
        is_muted=initial_muted,
        is_video_on=payload.is_video_on,
        is_hand_raised=False,
        is_screen_sharing=False,
        status="joined",
        joined_at=now,
    )
    db.add(participant)
    db.commit()
    db.refresh(participant)
    return serialize_participant(participant)


def leave_participant(db: Session, identifier: str, participant_id: str) -> ParticipantResponse:
    meeting = get_meeting_or_404(db, identifier)
    participant = db.get(MeetingParticipant, participant_id)
    if not participant or participant.meeting_id != meeting.id:
        raise HTTPException(status_code=404, detail="Participant not found in meeting")

    now = datetime.now(timezone.utc)
    if participant.status == "joined":
        participant.status = "left"
    participant.left_at = now
    participant.is_screen_sharing = False
    joined = ensure_utc(participant.joined_at)
    participant.duration_seconds = max(0, int((now - joined).total_seconds()))
    db.commit()
    db.refresh(participant)
    return serialize_participant(participant)


def mute_all_participants(db: Session, identifier: str) -> list[ParticipantResponse]:
    meeting = get_meeting_or_404(db, identifier)
    updated: list[ParticipantResponse] = []
    for p in meeting.participants:
        if p.status == "joined" and p.role != "host":
            p.is_muted = True
        if p.status == "joined":
            updated.append(serialize_participant(p))
    db.commit()
    return updated


def remove_participant(db: Session, identifier: str, participant_id: str) -> ParticipantResponse:
    meeting = get_meeting_or_404(db, identifier)
    participant = db.get(MeetingParticipant, participant_id)
    if not participant or participant.meeting_id != meeting.id:
        raise HTTPException(status_code=404, detail="Participant not found in meeting")
    if participant.role == "host":
        raise HTTPException(status_code=400, detail="Cannot remove the meeting host")

    now = datetime.now(timezone.utc)
    participant.status = "removed"
    participant.left_at = now
    participant.is_screen_sharing = False
    joined = ensure_utc(participant.joined_at)
    participant.duration_seconds = max(0, int((now - joined).total_seconds()))
    db.commit()
    db.refresh(participant)
    return serialize_participant(participant)


def add_message(
    db: Session, identifier: str, sender_name: str, message_text: str, participant_id: str | None
) -> MessageResponse:
    meeting = get_meeting_or_404(db, identifier)
    msg = MeetingMessage(
        meeting_id=meeting.id,
        participant_id=participant_id,
        sender_name=sender_name.strip(),
        message_text=message_text.strip(),
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return serialize_message(msg)
