"""REST API endpoints for meetings, validation, scheduling, and host controls."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.auth import resolve_current_user
from app.database import get_db
from app.models import User
from app.schemas import (
    DashboardSummaryResponse,
    JoinMeetingRequest,
    LeaveMeetingRequest,
    MeetingCreate,
    MeetingDetailResponse,
    MeetingResponse,
    MeetingUpdate,
    MeetingValidationResponse,
    MessageResponse,
    ParticipantResponse,
)
from app.services import meeting_service
from app.ws.manager import room_manager

router = APIRouter(prefix="/api/meetings", tags=["meetings"])


@router.get("/dashboard", response_model=DashboardSummaryResponse)
def get_dashboard(
    current_user: User = Depends(resolve_current_user),
    db: Session = Depends(get_db),
):
    user = meeting_service.serialize_user(current_user)
    live = meeting_service.list_meetings(db, filter_status="live")
    upcoming = [
        m for m in meeting_service.list_meetings(db, filter_status="upcoming") if m.status == "scheduled"
    ]
    recent = meeting_service.list_meetings(db, filter_status="recent")
    return DashboardSummaryResponse(
        user=user,
        live_meetings=live,
        upcoming_meetings=upcoming,
        recent_meetings=recent,
    )


@router.get("", response_model=list[MeetingResponse])
def list_meetings(
    status_filter: str = Query(default="all", alias="status"),
    q: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    return meeting_service.list_meetings(db, filter_status=status_filter, query=q)


@router.post("", response_model=MeetingResponse, status_code=status.HTTP_201_CREATED)
def create_meeting(
    payload: MeetingCreate,
    current_user: User = Depends(resolve_current_user),
    db: Session = Depends(get_db),
):
    return meeting_service.create_meeting(db, payload, host_user=current_user)


@router.get("/validate", response_model=MeetingValidationResponse)
def validate_meeting_query(identifier: str = Query(...), db: Session = Depends(get_db)):
    return meeting_service.validate_meeting(db, identifier)


@router.get("/validate/{identifier}", response_model=MeetingValidationResponse)
def validate_meeting_path(identifier: str, db: Session = Depends(get_db)):
    return meeting_service.validate_meeting(db, identifier)


@router.get("/{meeting_number}", response_model=MeetingDetailResponse)
def get_meeting_detail(meeting_number: str, db: Session = Depends(get_db)):
    return meeting_service.get_meeting_detail(db, meeting_number)


@router.patch("/{meeting_number}", response_model=MeetingResponse)
def update_meeting(meeting_number: str, payload: MeetingUpdate, db: Session = Depends(get_db)):
    return meeting_service.update_meeting(db, meeting_number, payload)


@router.post("/{meeting_number}/start", response_model=MeetingResponse)
def start_meeting(meeting_number: str, db: Session = Depends(get_db)):
    return meeting_service.start_meeting(db, meeting_number)


@router.post("/{meeting_number}/end", response_model=MeetingResponse)
async def end_meeting(meeting_number: str, db: Session = Depends(get_db)):
    result = meeting_service.end_meeting(db, meeting_number)
    room_manager.clear_controls(result.meeting_number)
    await room_manager.broadcast(
        result.meeting_number,
        {"type": "meeting_ended", "by": result.host_name},
    )
    return result


@router.delete("/{meeting_number}", status_code=status.HTTP_204_NO_CONTENT)
def delete_meeting(meeting_number: str, db: Session = Depends(get_db)):
    meeting_service.delete_meeting(db, meeting_number)


@router.post("/{meeting_number}/join", response_model=ParticipantResponse)
async def join_meeting(
    meeting_number: str, payload: JoinMeetingRequest, db: Session = Depends(get_db)
):
    normalized = meeting_service.normalize_meeting_number(meeting_number)
    if room_manager.is_locked(normalized) and not payload.is_host:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This meeting has been locked by the host.",
        )
    participant = meeting_service.join_participant(db, meeting_number, payload)
    await room_manager.broadcast_room_state(normalized)
    return participant


@router.post("/{meeting_number}/leave", response_model=ParticipantResponse)
async def leave_meeting(
    meeting_number: str, payload: LeaveMeetingRequest, db: Session = Depends(get_db)
):
    participant = meeting_service.leave_participant(db, meeting_number, payload.participant_id)
    normalized = meeting_service.normalize_meeting_number(meeting_number)
    await room_manager.broadcast_room_state(normalized)
    return participant


@router.post("/{meeting_number}/mute-all", response_model=list[ParticipantResponse])
async def mute_all_participants(meeting_number: str, db: Session = Depends(get_db)):
    participants = meeting_service.mute_all_participants(db, meeting_number)
    normalized = meeting_service.normalize_meeting_number(meeting_number)
    for p in participants:
        if p.role != "host":
            await room_manager.send_personal(
                normalized, p.id, {"type": "muted_by_host", "by": "Host"}
            )
    await room_manager.broadcast_room_state(normalized)
    return participants


@router.post(
    "/{meeting_number}/participants/{participant_id}/remove",
    response_model=ParticipantResponse,
)
async def remove_participant(
    meeting_number: str, participant_id: str, db: Session = Depends(get_db)
):
    removed = meeting_service.remove_participant(db, meeting_number, participant_id)
    normalized = meeting_service.normalize_meeting_number(meeting_number)
    await room_manager.send_personal(
        normalized, participant_id, {"type": "removed_by_host", "by": "Host"}
    )
    await room_manager.broadcast_room_state(normalized)
    return removed


@router.get("/{meeting_number}/messages", response_model=list[MessageResponse])
def get_meeting_messages(meeting_number: str, db: Session = Depends(get_db)):
    return meeting_service.get_meeting_detail(db, meeting_number).messages
