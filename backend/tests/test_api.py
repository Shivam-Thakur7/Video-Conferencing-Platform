"""Integration and WebSocket tests for the Zoom Clone FastAPI backend."""

from datetime import datetime, timedelta, timezone
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

BACKEND_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_ROOT))

from app import database  # noqa: E402
from app.seed import seed_database  # noqa: E402
from main import app  # noqa: E402


@pytest.fixture()
def client(tmp_path):
    test_db_path = tmp_path / "test_zoom.db"
    test_engine = create_engine(
        f"sqlite:///{test_db_path.as_posix()}",
        connect_args={"check_same_thread": False},
        future=True,
    )
    TestSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine, future=True)

    orig_engine = database.engine
    orig_session = database.SessionLocal
    database.engine = test_engine
    database.SessionLocal = TestSessionLocal
    database.init_db(test_engine)

    db = TestSessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()

    def override_get_db():
        s = TestSessionLocal()
        try:
            yield s
        finally:
            s.close()

    app.dependency_overrides[database.get_db] = override_get_db

    with TestClient(app) as tc:
        yield tc

    app.dependency_overrides.clear()
    database.engine = orig_engine
    database.SessionLocal = orig_session
    test_engine.dispose()


def test_dashboard_seeded_data(client: TestClient):
    res = client.get("/api/meetings/dashboard")
    assert res.status_code == 200
    body = res.json()
    assert body["user"]["avatar_initials"] == "ST"
    assert len(body["upcoming_meetings"]) >= 4
    assert len(body["recent_meetings"]) >= 3


def test_instant_meeting_creation_and_join_validation(client: TestClient):
    create_res = client.post(
        "/api/meetings",
        json={"topic": "Instant Brainstorm", "meeting_type": 1, "duration_minutes": 45},
    )
    assert create_res.status_code == 201
    meeting = create_res.json()
    num = meeting["meeting_number"]
    assert len(num) == 11
    assert meeting["status"] == "live"
    assert meeting["invite_path"] == f"/meeting/{num}"

    # Validate by raw ID, formatted ID, and full URL
    for identifier in [
        num,
        meeting["formatted_meeting_number"],
        f"https://zoom-clone.vercel.app/meeting/{num}?pwd={meeting['passcode']}",
    ]:
        val = client.get("/api/meetings/validate", params={"identifier": identifier})
        assert val.status_code == 200
        assert val.json()["valid"] is True
        assert val.json()["meeting"]["meeting_number"] == num

    # Invalid ID
    bad = client.get("/api/meetings/validate/99900011122")
    assert bad.status_code == 200
    assert bad.json()["valid"] is False


def test_schedule_meeting_appears_in_upcoming(client: TestClient):
    future_time = (datetime.now(timezone.utc) + timedelta(hours=5)).isoformat()
    res = client.post(
        "/api/meetings",
        json={
            "topic": "Q1 Architecture Review",
            "agenda": "Review SQLite schema & WebRTC scaling",
            "meeting_type": 2,
            "start_time": future_time,
            "duration_minutes": 60,
        },
    )
    assert res.status_code == 201
    created = res.json()
    assert created["status"] == "scheduled"

    dash = client.get("/api/meetings/dashboard").json()
    topics = [m["topic"] for m in dash["upcoming_meetings"]]
    assert "Q1 Architecture Review" in topics


def test_participants_host_controls_and_websocket_sync(client: TestClient):
    meeting = client.post(
        "/api/meetings", json={"topic": "Live Host Control Room", "meeting_type": 1}
    ).json()
    num = meeting["meeting_number"]

    host = client.post(
        f"/api/meetings/{num}/join",
        json={"display_name": "Shivam Thakur", "is_host": True, "is_muted": False, "is_video_on": True},
    ).json()
    guest = client.post(
        f"/api/meetings/{num}/join",
        json={"display_name": "Guest Alex", "is_host": False, "is_muted": False, "is_video_on": True},
    ).json()

    with client.websocket_connect(f"/ws/meetings/{num}?participant_id={host['id']}") as ws_host:
        init_host = ws_host.receive_json()
        assert init_host["type"] == "room_init"
        assert len(init_host["participants"]) == 2

        with client.websocket_connect(f"/ws/meetings/{num}?participant_id={guest['id']}") as ws_guest:
            init_guest = ws_guest.receive_json()
            assert init_guest["type"] == "room_init"
            peer_evt = ws_host.receive_json()
            assert peer_evt["type"] == "peer_joined"

            # Chat message sent by guest persists and broadcasts
            ws_guest.send_json({"type": "chat_message", "message_text": "Hello Zoom room!"})
            chat_guest = ws_guest.receive_json()
            chat_host = ws_host.receive_json()
            assert chat_guest["type"] == "chat_message"
            assert chat_host["message"]["message_text"] == "Hello Zoom room!"

            # Host Mute All mutes guest
            ws_host.send_json({"type": "host_mute_all"})
            muted_evt = ws_guest.receive_json()
            assert muted_evt["type"] == "muted_by_host"

    # Host removes guest via REST endpoint
    rm = client.post(f"/api/meetings/{num}/participants/{guest['id']}/remove")
    assert rm.status_code == 200
    assert rm.json()["status"] == "removed"

    # End meeting & verify validation rejects ended meeting
    end_res = client.post(f"/api/meetings/{num}/end")
    assert end_res.status_code == 200
    assert end_res.json()["status"] == "ended"

    val_after = client.get(f"/api/meetings/validate/{num}").json()
    assert val_after["valid"] is False


def test_host_controls_lock_and_permissions(client: TestClient):
    created = client.post(
        "/api/meetings",
        json={"topic": "Admin Control Test", "meeting_type": 1, "duration_minutes": 45},
    ).json()
    num = created["meeting_number"]

    host = client.post(
        f"/api/meetings/{num}/join",
        json={"display_name": "Shivam Thakur", "is_host": True, "is_muted": False, "is_video_on": True},
    ).json()
    guest = client.post(
        f"/api/meetings/{num}/join",
        json={"display_name": "Priya Nair", "is_host": False, "is_muted": False, "is_video_on": True},
    ).json()

    with client.websocket_connect(f"/ws/meetings/{num}?participant_id={host['id']}") as ws_host:
        ws_host.receive_json()
        with client.websocket_connect(f"/ws/meetings/{num}?participant_id={guest['id']}") as ws_guest:
            init_g = ws_guest.receive_json()
            assert init_g["host_controls"]["allow_chat"] is True
            ws_host.receive_json()  # peer_joined

            # Host disables chat, unmute, video, and locks meeting
            ws_host.send_json(
                {
                    "type": "host_controls_update",
                    "controls": {
                        "lock_meeting": True,
                        "allow_chat": False,
                        "allow_unmute": False,
                        "allow_video": False,
                    },
                }
            )
            upd = ws_guest.receive_json()
            assert upd["type"] == "host_controls_updated"
            assert upd["controls"]["lock_meeting"] is True
            assert upd["controls"]["allow_chat"] is False

            # Blocked non-host join raises 403 while locked
            locked_join = client.post(
                f"/api/meetings/{num}/join",
                json={"display_name": "Blocked Guest", "is_host": False, "is_muted": True, "is_video_on": False},
            )
            assert locked_join.status_code == 403

            # End meeting clears lock cleanly
            client.post(f"/api/meetings/{num}/end")


def test_auth_signup_login_and_authenticated_meeting(client: TestClient):
    # Sign up a new user
    signup_res = client.post(
        "/api/auth/signup",
        json={
            "email": "ananya@zoomworkplace.dev",
            "password": "Password123!",
            "first_name": "Ananya",
            "last_name": "Verma",
        },
    )
    assert signup_res.status_code == 201
    auth_data = signup_res.json()
    assert auth_data["user"]["display_name"] == "Ananya Verma"
    token = auth_data["access_token"]

    # Login with newly registered account
    login_res = client.post(
        "/api/auth/login",
        json={"email": "ananya@zoomworkplace.dev", "password": "Password123!"},
    )
    assert login_res.status_code == 200
    assert login_res.json()["user"]["email"] == "ananya@zoomworkplace.dev"

    # Authenticated meeting creation attributes host cleanly
    headers = {"Authorization": f"Bearer {token}"}
    me_res = client.get("/api/users/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["display_name"] == "Ananya Verma"

    created = client.post(
        "/api/meetings",
        headers=headers,
        json={"topic": "Ananya Architecture Review", "meeting_type": 2, "duration_minutes": 30},
    )
    assert created.status_code == 201
    assert created.json()["host_name"] == "Ananya Verma"

    # End meeting moves it into recent_meetings in dashboard
    num = created.json()["meeting_number"]
    client.post(f"/api/meetings/{num}/start", headers=headers)
    client.post(f"/api/meetings/{num}/end", headers=headers)
    dash = client.get("/api/meetings/dashboard", headers=headers).json()
    recent_nums = [m["meeting_number"] for m in dash["recent_meetings"]]
    assert num in recent_nums
