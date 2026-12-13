"""Idempotent database seeder for realistic Zoom Workplace sample data."""

from datetime import datetime, timedelta, timezone
import json
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import hash_password
from app.config import DEFAULT_USER_ID
from app.models import (
    Meeting,
    MeetingMessage,
    MeetingOccurrence,
    MeetingParticipant,
    User,
)


def seed_database(db: Session) -> None:
    """Populate default user, upcoming meetings, and recent meetings if empty."""
    existing_user = db.get(User, DEFAULT_USER_ID)
    if not existing_user:
        user = User(
            id=DEFAULT_USER_ID,
            email="shivam.thakur@zoomworkplace.dev",
            password_hash=hash_password("Zoom@2026"),
            first_name="Shivam",
            last_name="Thakur",
            display_name="Shivam Thakur",
            avatar_initials="ST",
            avatar_color="#0B5CFF",
            pmi="8425193041",
            account_type="pro",
            timezone="Asia/Kolkata",
        )
        db.add(user)
        db.flush()
    elif not existing_user.password_hash:
        existing_user.password_hash = hash_password("Zoom@2026")
        db.flush()

    existing_meetings = db.scalar(select(Meeting.id).limit(1))
    if existing_meetings:
        db.commit()
        return

    now = datetime.now(timezone.utc).replace(second=0, microsecond=0)

    sample_meetings = [
        # Upcoming / Scheduled meetings
        {
            "meeting_number": "84729104821",
            "topic": "Product & Engineering Weekly Sync",
            "agenda": "Review Q4 Zoom Workplace roadmap, WebRTC latency benchmarks, and sprint blockers.",
            "meeting_type": 2,
            "status": "scheduled",
            "start_time": now + timedelta(minutes=45),
            "duration_minutes": 45,
            "passcode": "482910",
            "settings": {"mute_upon_entry": True, "waiting_room": False, "host_video": True, "participant_video": True},
        },
        {
            "meeting_number": "89140238194",
            "topic": "Design Critique: Prism UI & Video Grid",
            "agenda": "Walk through responsive gallery layout, floating reaction animations, and accessibility contrast.",
            "meeting_type": 2,
            "status": "scheduled",
            "start_time": now + timedelta(hours=3),
            "duration_minutes": 60,
            "passcode": "774120",
            "settings": {"mute_upon_entry": False, "waiting_room": True, "host_video": True, "participant_video": True},
        },
        {
            "meeting_number": "83519027411",
            "topic": "Customer Onboarding & Live Demo",
            "agenda": "Live walkthrough of instant meeting rooms, invite link validation, and host controls.",
            "meeting_type": 2,
            "status": "scheduled",
            "start_time": now + timedelta(days=1, hours=2),
            "duration_minutes": 30,
            "passcode": "190283",
            "settings": {"mute_upon_entry": True, "waiting_room": False, "host_video": True, "participant_video": False},
        },
        {
            "meeting_number": "86420911537",
            "topic": "Architecture Deep Dive: FastAPI + SQLite",
            "agenda": "Evaluate relational schema, occurrence tracking, and WebSocket signaling scale.",
            "meeting_type": 3,
            "status": "scheduled",
            "start_time": now + timedelta(days=2, hours=4),
            "duration_minutes": 60,
            "passcode": "558201",
            "settings": {"mute_upon_entry": False, "waiting_room": False, "host_video": True, "participant_video": True},
        },
        # Recent / Completed meetings
        {
            "meeting_number": "81928374650",
            "topic": "Frontend Sprint Planning",
            "agenda": "Next.js App Router SPA structure, Tailwind design tokens, and reusable components.",
            "meeting_type": 2,
            "status": "ended",
            "start_time": now - timedelta(hours=5),
            "started_at": now - timedelta(hours=5),
            "ended_at": now - timedelta(hours=4, minutes=12),
            "duration_minutes": 45,
            "passcode": "312094",
            "participants": [
                ("Shivam Thakur", "host", 2880),
                ("Sydney Ren", "participant", 2790),
                ("Jane Harper", "participant", 2640),
                ("Matteo Russo", "participant", 2850),
            ],
            "messages": [
                ("Sydney Ren", "Morning everyone! Ready to review the Figma tokens?"),
                ("Shivam Thakur", "Yes, sharing screen in a moment."),
                ("Matteo Russo", "The #0B5CFF primary CTA contrast looks crisp."),
            ],
        },
        {
            "meeting_number": "80492183742",
            "topic": "1:1 Engineering Sync",
            "agenda": "Quick check-in on WebRTC ICE candidate handling and SQLite indexing.",
            "meeting_type": 1,
            "status": "ended",
            "start_time": now - timedelta(days=1, hours=3),
            "started_at": now - timedelta(days=1, hours=3),
            "ended_at": now - timedelta(days=1, hours=2, minutes=35),
            "duration_minutes": 30,
            "passcode": "902184",
            "participants": [
                ("Shivam Thakur", "host", 1500),
                ("Ruby Novak", "participant", 1480),
            ],
            "messages": [
                ("Ruby Novak", "WebSocket reconnect worked smoothly on tab refresh."),
            ],
        },
        {
            "meeting_number": "87301928475",
            "topic": "Platform Security & Compliance Review",
            "agenda": "Verify meeting passcode validation and host remove-participant flow.",
            "meeting_type": 2,
            "status": "ended",
            "start_time": now - timedelta(days=2, hours=6),
            "started_at": now - timedelta(days=2, hours=6),
            "ended_at": now - timedelta(days=2, hours=5, minutes=10),
            "duration_minutes": 60,
            "passcode": "648291",
            "participants": [
                ("Shivam Thakur", "host", 3000),
                ("Nicole Lin", "participant", 2950),
                ("Patrick Chen", "participant", 2910),
            ],
            "messages": [],
        },
    ]

    for item in sample_meetings:
        meeting = Meeting(
            meeting_number=item["meeting_number"],
            host_id=DEFAULT_USER_ID,
            topic=item["topic"],
            agenda=item["agenda"],
            meeting_type=item["meeting_type"],
            status=item["status"],
            start_time=item["start_time"],
            duration_minutes=item["duration_minutes"],
            timezone="Asia/Kolkata",
            passcode=item["passcode"],
            invite_path=f"/meeting/{item['meeting_number']}",
            settings_json=json.dumps(item.get("settings", {})),
            started_at=item.get("started_at"),
            ended_at=item.get("ended_at"),
        )
        db.add(meeting)
        db.flush()

        occ = MeetingOccurrence(
            meeting_id=meeting.id,
            occurrence_start_time=item["start_time"],
            occurrence_end_time=item["start_time"] + timedelta(minutes=item["duration_minutes"]),
            status="completed" if item["status"] == "ended" else "scheduled",
        )
        db.add(occ)

        first_participant_id = None
        for idx, (name, role, dur) in enumerate(item.get("participants", [])):
            p = MeetingParticipant(
                meeting_id=meeting.id,
                user_id=DEFAULT_USER_ID if role == "host" else None,
                display_name=name,
                role=role,
                is_muted=role != "host",
                is_video_on=True,
                status="left",
                joined_at=item["started_at"],
                left_at=item["ended_at"],
                duration_seconds=dur,
            )
            db.add(p)
            db.flush()
            if idx == 0:
                first_participant_id = p.id

        for sender, text in item.get("messages", []):
            db.add(
                MeetingMessage(
                    meeting_id=meeting.id,
                    participant_id=first_participant_id,
                    sender_name=sender,
                    message_text=text,
                    created_at=item.get("started_at") or now,
                )
            )

    db.commit()
