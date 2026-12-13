# Zoom Workplace Clone — Video Conferencing Platform

A full-stack video conferencing web application modeled after **Zoom Workplace** and **Zoom Web Client**, featuring an authentic Zoom design system, instant and scheduled meetings, Meeting ID & invite-link validation, and a real-time multi-tab WebRTC + WebSocket meeting room with host controls.

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router SPA), React, TypeScript, Tailwind CSS v4, Lucide Icons, `Inter` & `Newsreader` fonts
- **Backend:** Python 3.13, FastAPI, SQLAlchemy 2.0, Pydantic v2, Native FastAPI WebSockets
- **Database:** SQLite (`zoom_clone.db`) with Zoom-inspired relational schema & automatic seeding
- **Real-Time Media & Signaling:** WebRTC (`RTCPeerConnection` peer-to-peer mesh for audio/video/screen share) + FastAPI WebSocket room manager (`/ws/meetings/{meeting_number}`)

---

## Core Features Implemented

1. **Zoom.com Landing Page (`/`)**
   - Faithful replica of `https://www.zoom.com/` featuring the scroll-reactive `78px` header (transparent/white over the hero transitioning to solid white + `#0B5CFF` logo on scroll), `Meet v` dropdown (`Join a meeting`, `Host a meeting`, `Schedule a meeting`, `Personal Meeting Room`, `Open Workplace Dashboard`), 5-card interactive Product Carousel, **My Notes** AI spotlight with embedded Workplace frame, 3-card Analyst Recognition grid, 5-tab Platform Showcase (`Collaboration`, `Customer support`, `Marketing`, `Sales`, `Employee engagement`), Logo Marquee & Ratings (`4.5/5`, `4.6/5`, `8.6/10`), expanding Customer Stories (`Major League Baseball™`, `TheShareCo`, `Cricut`, `Capital One`), News Bento Grid, and `#00031F` Footer.
2. **Zoom Workplace Dashboard (`/workspace`)**
   - Dedicated Zoom Workplace command center (`New Meeting`, `Join`, `Schedule`, `Share Screen`), live digital clock + "Up Next" card, search bar, **Live**, **Upcoming**, and **Recent Meetings** sections backed by SQLite, with `Copy Invitation`, `Details`, `Start`/`Restart`, `Delete`, and editable Profile & Device Settings (`ST` avatar).
3. **Instant Meeting Creation**
   - Generates a unique 11-digit Zoom-style Meeting ID (`XXX XXXX XXXX`), 6-digit passcode, and shareable invite link (`/meeting/{meeting_number}`), marks the meeting `live`, and redirects directly into the meeting room as host.
4. **Join Meeting & Validation (`/join` & Join Modal & Pre-Join Lobby)**
   - Accepts either a formatted/unformatted Meeting ID (`847 2910 4821` or `84729104821`) or a full invite URL.
   - Validates meeting existence and active status against `GET /api/meetings/validate`.
   - Prompts for **Display Name** and pre-join audio/video preferences (including a camera/mic preview lobby when visiting an invite link directly).
5. **Schedule Meetings**
   - Create scheduled or recurring meetings with Topic, Agenda, Date & Time picker, Duration, Time Zone, Auto-generated ID or Personal Meeting ID (PMI), Passcode, and Meeting Options (`host_video`, `participant_video`, `mute_upon_entry`, `waiting_room`).
   - Persists in SQLite (`meetings` + `meeting_occurrences`) and immediately updates **Upcoming Meetings** with a formatted invitation preview.
6. **Live WebRTC + WebSocket Meeting Room (`/meeting/[id]`)**
   - Real local webcam/microphone (`getUserMedia`) and screen sharing (`getDisplayMedia`) with graceful fallback when devices have no camera/mic.
   - Multi-tab / multi-browser peer-to-peer WebRTC media streaming, **Gallery** & **Speaker** view switcher, floating animated emoji reactions, raise hand, meeting info card, notes popover, quality feedback modal, and persisted **Meeting Chat**.
   - **Host Admin Controls:** Mute individual participants, **Mute All**, **Remove Participant**, real-time **Host tools** drawer (`Waiting room`, `Lock meeting` returning HTTP 403 to new joiners, `Unmute self`, `Start video`, `Chat`, `Rename self`, `Turn all off`), and **End Meeting for All** vs **Leave Meeting**.
7. **Optional User Authentication (`/signin`)**
   - Full `Sign Up` & `Sign In` backed by PBKDF2-SHA256 password hashing and 7-day signed bearer tokens (`/api/auth/signup`, `/api/auth/login`, `/api/auth/me`), assigning each new account its own unique Personal Meeting ID (PMI).
   - Preserves zero-friction **Default User** mode (`Shivam Thakur`, `shivam.thakur@zoomworkplace.dev` / `Zoom@2026`): any unauthenticated visitor can evaluate `/workspace`, scheduling, joining, and live rooms immediately without hitting a login wall.

---

## Database Schema Design (SQLite)

Modeled after Zoom's relational entity separation between accounts, meeting templates, scheduled occurrences, runtime participants, and persisted chat:

```mermaid
erDiagram
    users ||--o{ meetings : hosts
    meetings ||--o{ meeting_occurrences : schedules
    meetings ||--o{ meeting_participants : tracks
    meetings ||--o{ meeting_messages : stores
    users ||--o{ meeting_participants : joins_as
    meeting_participants ||--o{ meeting_messages : sends
```

- **`users`**: `id`, `email`, `password_hash`, `first_name`, `last_name`, `display_name`, `avatar_initials`, `avatar_color`, `pmi` (Personal Meeting ID), `account_type`, `timezone`, `created_at`
- **`meetings`**: `id`, `meeting_number` (unique 10–11 digit ID), `host_id` (FK), `topic`, `agenda`, `meeting_type` (`1`=Instant, `2`=Scheduled, `3`=Recurring), `status` (`scheduled` | `live` | `ended`), `start_time`, `duration_minutes`, `timezone`, `passcode`, `invite_path`, `settings_json`, `started_at`, `ended_at`
- **`meeting_occurrences`**: `id`, `meeting_id` (FK, cascade), `occurrence_start_time`, `occurrence_end_time`, `status`
- **`meeting_participants`**: `id`, `meeting_id` (FK, cascade), `user_id` (FK, nullable for guests), `display_name`, `role` (`host` | `participant`), `is_muted`, `is_video_on`, `is_hand_raised`, `is_screen_sharing`, `status` (`joined` | `left` | `removed`), `joined_at`, `left_at`, `duration_seconds`
- **`meeting_messages`**: `id`, `meeting_id` (FK, cascade), `participant_id` (FK, nullable), `sender_name`, `message_text`, `created_at`

---

## Project Structure

```text
├── backend/
│   ├── app/
│   │   ├── routers/          # REST (auth, users, meetings) & WebSocket (/ws/meetings/{id})
│   │   ├── services/         # Business logic, ID normalization/generation, serialization
│   │   ├── ws/               # RoomConnectionManager & WebRTC signaling relay
│   │   ├── auth.py           # PBKDF2 password hashing & HMAC bearer token helpers
│   │   ├── config.py         # Environment & CORS configuration
│   │   ├── database.py       # SQLite engine + FK pragma + schema migrations
│   │   ├── models.py         # SQLAlchemy ORM models
│   │   ├── schemas.py        # Pydantic v2 schemas
│   │   └── seed.py           # Idempotent sample user, upcoming & recent meetings seeder
│   ├── tests/test_api.py     # Pytest REST, auth & WebSocket integration tests
│   ├── .python-version       # Python 3.12.8 pin for Render binary wheels
│   ├── main.py               # FastAPI entrypoint
│   ├── Procfile              # Railway / Render process file
│   ├── render.yaml           # Render Web Service blueprint
│   └── requirements.txt
├── frontend/
│   ├── public/zoom-assets/   # Cached Zoom marketing & UI media assets
│   ├── src/
│   │   ├── app/              # Next.js App Router pages (/, /workspace, /join, /meetings, /meetings/[id], /meeting/schedule, /meeting/[id], /signin)
│   │   ├── components/
│   │   │   ├── dashboard/    # Modals (Join, Schedule, QualityFeedback, Settings) & MeetingCard
│   │   │   ├── landing/      # zoom.com LandingNavbar, HeroCarousel, MyNotes, Platform, Footer
│   │   │   ├── meeting/      # PreJoinLobby, MeetingTopBar, ParticipantTile, Controls, Drawers
│   │   │   ├── portal/       # ZoomPortalLayout shared by /meetings, /meetings/[id], /meeting/schedule
│   │   │   ├── workplace/    # WorkplaceShell, Home, Chat, Meetings, Contacts & Resources views
│   │   │   └── ui/           # ZoomLogo, Modal, Avatar, Toast, ProfilePopover, ZoomVirtualAgent
│   │   ├── config/           # Data-driven arrays (zoomData.ts, zoomLandingData.ts)
│   │   ├── hooks/            # useMeetingRoom.ts (WebRTC + WebSocket state machine)
│   │   ├── lib/api.ts        # Typed API client & invite/URL parsers
│   │   └── types/zoom.ts     # Shared TypeScript interfaces
│   └── .env.example
├── STEPS.md                  # Architecture & resume tracker
└── README.md
```

---

## Local Setup & Running

### 1. Backend (FastAPI + SQLite)

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate  |  macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

- API runs at `http://localhost:8000` (Swagger docs at `http://localhost:8000/docs`).
- On startup, `zoom_clone.db` is created and seeded automatically with a default user (`Shivam Thakur` / `ST`), upcoming meetings, and recent meetings.

### 2. Frontend (Next.js)

```bash
cd frontend
npm install
# Create frontend/.env.local if not present:
# NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev
```

- App runs at `http://localhost:3000`.

### 3. Running Tests

```bash
# Backend integration & WebSocket tests
cd backend
pytest -v

# Frontend production build verification
cd ../frontend
npm run build
```

---

## Deployment Guide (Vercel + Render / Railway)

Because SQLite stores state on disk, deploy the **FastAPI + SQLite backend** on a stateful web service (**Render** or **Railway**) and the **Next.js frontend** on **Vercel**:

1. **Backend (Render or Railway):**
   - Point a new Web Service to `backend/` (Render config included in `backend/render.yaml`, or `backend/Procfile`).
   - Build command: `pip install -r requirements.txt`
   - Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - Set environment variable `CORS_ORIGINS` to your Vercel URL (e.g. `https://your-app.vercel.app`).
2. **Frontend (Vercel):**
   - Import the repository on Vercel with **Root Directory** set to `frontend`.
   - Add environment variable `NEXT_PUBLIC_API_URL` = your deployed Render/Railway backend URL (`https://your-api.onrender.com`).

---

## Assumptions Made

- **Default Authenticated User + Optional Login/Signup:** Per project specifications, no login screen blocks the dashboard; a default user (`Shivam Thakur`, initials `ST`, PMI `842 519 3041`) is seeded and assumed signed in. Users can also open `/signin` to sign up for a new account, sign in (or use demo credentials `shivam.thakur@zoomworkplace.dev` / `Zoom@2026`), or switch accounts cleanly.
- **WebRTC Topology:** Uses a peer-to-peer `RTCPeerConnection` mesh relayed via FastAPI WebSockets with public Google STUN (`stun:stun.l.google.com:19302`), ideal for small-to-medium meetings without requiring an external SFU server.
- **No-Hardware Environments:** If a browser lacks camera/microphone permissions or hardware, the meeting room degrades gracefully to avatar tiles while keeping chat, reactions, screen share, and host controls fully functional.
