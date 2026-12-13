"""WebSocket route for real-time meeting room state and WebRTC signaling."""

from fastapi import APIRouter, Query, WebSocket, WebSocketDisconnect

from app import database
from app.services import meeting_service
from app.ws.manager import room_manager

router = APIRouter(tags=["websocket"])


@router.websocket("/ws/meetings/{meeting_number}")
async def meeting_websocket(
    websocket: WebSocket,
    meeting_number: str,
    participant_id: str = Query(...),
):
    normalized = meeting_service.normalize_meeting_number(meeting_number)
    await room_manager.connect(normalized, participant_id, websocket)

    # Send initial snapshot to the newly connected participant and notify peers
    db = database.SessionLocal()
    try:
        detail = meeting_service.get_meeting_detail(db, normalized)
        active = [
            p.model_dump(mode="json") for p in detail.participants if p.status == "joined"
        ]
        messages = [m.model_dump(mode="json") for m in detail.messages]
        await room_manager.send_personal(
            normalized,
            participant_id,
            {
                "type": "room_init",
                "participants": active,
                "messages": messages,
                "meeting_status": detail.status,
                "host_controls": room_manager.get_controls(normalized),
            },
        )
        await room_manager.broadcast(
            normalized,
            {
                "type": "peer_joined",
                "participant_id": participant_id,
                "participants": active,
            },
            exclude_participant_id=participant_id,
        )
    except Exception:
        pass
    finally:
        db.close()

    try:
        while True:
            data = await websocket.receive_json()
            await room_manager.handle_event(normalized, participant_id, data)
    except WebSocketDisconnect:
        room_manager.disconnect(normalized, participant_id)
        room_manager.mark_disconnected_in_db(normalized, participant_id)
        await room_manager.broadcast_room_state(normalized)
    except Exception:
        room_manager.disconnect(normalized, participant_id)
        room_manager.mark_disconnected_in_db(normalized, participant_id)
        await room_manager.broadcast_room_state(normalized)
