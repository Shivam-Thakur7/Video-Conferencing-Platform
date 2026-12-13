"""WebSocket room manager for real-time meeting sync and WebRTC signaling."""

from collections import defaultdict
from datetime import datetime, timezone
from fastapi import WebSocket

from app import database
from app.models import MeetingParticipant
from app.services import meeting_service


DEFAULT_HOST_CONTROLS: dict[str, bool] = {
    "waiting_room": False,
    "lock_meeting": False,
    "allow_unmute": True,
    "allow_video": True,
    "allow_chat": True,
    "allow_rename": True,
}


class RoomConnectionManager:
    """Tracks live WebSocket connections and host controls per meeting_number."""

    def __init__(self) -> None:
        self.rooms: dict[str, dict[str, WebSocket]] = defaultdict(dict)
        self.controls: dict[str, dict[str, bool]] = {}

    def get_controls(self, meeting_number: str) -> dict[str, bool]:
        if meeting_number not in self.controls:
            self.controls[meeting_number] = dict(DEFAULT_HOST_CONTROLS)
        return self.controls[meeting_number]

    def is_locked(self, meeting_number: str) -> bool:
        return bool(self.get_controls(meeting_number).get("lock_meeting", False))

    def clear_controls(self, meeting_number: str) -> None:
        self.controls.pop(meeting_number, None)

    async def connect(self, meeting_number: str, participant_id: str, ws: WebSocket) -> None:
        await ws.accept()
        self.rooms[meeting_number][participant_id] = ws

    def disconnect(self, meeting_number: str, participant_id: str) -> None:
        room = self.rooms.get(meeting_number)
        if room and participant_id in room:
            del room[participant_id]
            if not room:
                del self.rooms[meeting_number]

    async def send_personal(
        self, meeting_number: str, participant_id: str, payload: dict
    ) -> None:
        ws = self.rooms.get(meeting_number, {}).get(participant_id)
        if ws:
            try:
                await ws.send_json(payload)
            except Exception:
                self.disconnect(meeting_number, participant_id)

    async def broadcast(
        self, meeting_number: str, payload: dict, exclude_participant_id: str | None = None
    ) -> None:
        room = dict(self.rooms.get(meeting_number, {}))
        for pid, ws in room.items():
            if exclude_participant_id and pid == exclude_participant_id:
                continue
            try:
                await ws.send_json(payload)
            except Exception:
                self.disconnect(meeting_number, pid)

    async def broadcast_room_state(self, meeting_number: str) -> None:
        db = database.SessionLocal()
        try:
            detail = meeting_service.get_meeting_detail(db, meeting_number)
            active_participants = [
                p.model_dump(mode="json")
                for p in detail.participants
                if p.status == "joined"
            ]
            await self.broadcast(
                meeting_number,
                {
                    "type": "participants_updated",
                    "participants": active_participants,
                    "meeting_status": detail.status,
                },
            )
        except Exception:
            pass
        finally:
            db.close()

    async def handle_event(
        self, meeting_number: str, participant_id: str, data: dict
    ) -> None:
        event_type = data.get("type")

        # WebRTC peer-to-peer signaling relay
        if event_type in ("rtc_offer", "rtc_answer", "rtc_ice_candidate"):
            target_id = data.get("target_participant_id")
            if target_id:
                await self.send_personal(
                    meeting_number,
                    target_id,
                    {
                        "type": event_type,
                        "from_participant_id": participant_id,
                        "sdp": data.get("sdp"),
                        "candidate": data.get("candidate"),
                    },
                )
            return

        if event_type == "reaction":
            await self.broadcast(
                meeting_number,
                {
                    "type": "reaction",
                    "participant_id": participant_id,
                    "sender_name": data.get("sender_name", "Participant"),
                    "emoji": data.get("emoji", "👍"),
                },
            )
            return

        db = database.SessionLocal()
        try:
            participant = db.get(MeetingParticipant, participant_id)
            if not participant:
                return

            if event_type == "media_toggle":
                controls = self.get_controls(meeting_number)
                if "is_muted" in data:
                    want_unmute = not bool(data["is_muted"])
                    if want_unmute and participant.role != "host" and not controls["allow_unmute"]:
                        await self.send_personal(
                            meeting_number,
                            participant.id,
                            {"type": "muted_by_host", "by": "Host"},
                        )
                        return
                    participant.is_muted = bool(data["is_muted"])
                if "is_video_on" in data:
                    want_video = bool(data["is_video_on"])
                    if want_video and participant.role != "host" and not controls["allow_video"]:
                        return
                    participant.is_video_on = want_video
                if "is_hand_raised" in data:
                    participant.is_hand_raised = bool(data["is_hand_raised"])
                if "is_screen_sharing" in data:
                    participant.is_screen_sharing = bool(data["is_screen_sharing"])
                db.commit()
                await self.broadcast_room_state(meeting_number)

            elif event_type == "chat_message":
                controls = self.get_controls(meeting_number)
                if participant.role != "host" and not controls["allow_chat"]:
                    return
                text = str(data.get("message_text", "")).strip()
                if not text:
                    return
                msg = meeting_service.add_message(
                    db,
                    meeting_number,
                    sender_name=participant.display_name,
                    message_text=text,
                    participant_id=participant.id,
                )
                await self.broadcast(
                    meeting_number,
                    {"type": "chat_message", "message": msg.model_dump(mode="json")},
                )

            elif event_type == "host_controls_update":
                if participant.role != "host":
                    return
                incoming = data.get("controls") or {}
                current = self.get_controls(meeting_number)
                for key in DEFAULT_HOST_CONTROLS:
                    if key in incoming:
                        current[key] = bool(incoming[key])
                # Immediately enforce muted / video off on non-hosts if disabled
                if not current["allow_unmute"] or not current["allow_video"]:
                    peers = (
                        db.query(MeetingParticipant)
                        .filter(
                            MeetingParticipant.meeting_id == participant.meeting_id,
                            MeetingParticipant.status == "joined",
                            MeetingParticipant.role != "host",
                        )
                        .all()
                    )
                    for peer in peers:
                        if not current["allow_unmute"]:
                            peer.is_muted = True
                        if not current["allow_video"]:
                            peer.is_video_on = False
                    db.commit()
                await self.broadcast(
                    meeting_number,
                    {"type": "host_controls_updated", "controls": current},
                )
                await self.broadcast_room_state(meeting_number)

            elif event_type == "host_mute_all":
                if participant.role != "host":
                    return
                meeting_service.mute_all_participants(db, meeting_number)
                await self.broadcast(
                    meeting_number,
                    {"type": "muted_by_host", "by": participant.display_name},
                    exclude_participant_id=participant.id,
                )
                await self.broadcast_room_state(meeting_number)

            elif event_type == "host_mute_participant":
                if participant.role != "host":
                    return
                target_id = data.get("target_participant_id")
                target = db.get(MeetingParticipant, target_id) if target_id else None
                if target and target.meeting_id == participant.meeting_id:
                    target.is_muted = True
                    db.commit()
                    await self.send_personal(
                        meeting_number,
                        target.id,
                        {"type": "muted_by_host", "by": participant.display_name},
                    )
                    await self.broadcast_room_state(meeting_number)

            elif event_type == "host_remove_participant":
                if participant.role != "host":
                    return
                target_id = data.get("target_participant_id")
                if target_id:
                    meeting_service.remove_participant(db, meeting_number, target_id)
                    await self.send_personal(
                        meeting_number,
                        target_id,
                        {"type": "removed_by_host", "by": participant.display_name},
                    )
                    await self.broadcast_room_state(meeting_number)

            elif event_type == "host_end_meeting":
                if participant.role != "host":
                    return
                meeting_service.end_meeting(db, meeting_number)
                self.clear_controls(meeting_number)
                await self.broadcast(
                    meeting_number,
                    {"type": "meeting_ended", "by": participant.display_name},
                )
        finally:
            db.close()

    def mark_disconnected_in_db(self, meeting_number: str, participant_id: str) -> None:
        db = database.SessionLocal()
        try:
            participant = db.get(MeetingParticipant, participant_id)
            if participant and participant.status == "joined":
                now = datetime.now(timezone.utc)
                participant.status = "left"
                participant.left_at = now
                participant.is_screen_sharing = False
                joined = meeting_service.ensure_utc(participant.joined_at)
                participant.duration_seconds = max(0, int((now - joined).total_seconds()))
                db.commit()
        except Exception:
            pass
        finally:
            db.close()


room_manager = RoomConnectionManager()
