# STEPS.md — Zoom Clone Development & Resume Tracker

> This file tracks architecture decisions, exact design tokens extracted from `https://www.zoom.com/` and `https://app.zoom.us/wc/`, and step-by-step progress so any AI agent or developer can resume seamlessly.

## 1. Confirmed Requirements & Architecture Decisions
- **UI Aesthetic:** Zoom Workplace Web App + `zoom.com` header hybrid (`78px` dark-navy/gradient-ready top bar with `Meet v` dropdown + Zoom Workplace Home action tiles, live clock, Upcoming & Recent Meetings).
- **Meeting Room:** Full interactive WebRTC (`RTCPeerConnection` mesh) + FastAPI WebSocket room (`/ws/meetings/{meeting_number}`), supporting live multi-tab audio/video/screen-share, in-meeting persisted chat, reactions, raise hand, and Host Controls (Mute, Mute All, Remove Participant, End Meeting for All).
- **Deployment Target:** Frontend (`frontend/`) on Vercel + Backend (`backend/`) FastAPI & SQLite on Render / Railway.
- **Auth Model:** No login required; default user (`Shivam Thakur`, `ST`, PMI `842-519-3041`) assumed logged in, with editable profile/settings drawer.

## 2. Extracted Zoom Design Tokens (via Playwright DevTools Inspection)
- **Fonts:** `Inter` (UI/body, `14px`/`16px`, weights `400/500/600/700`), `Newsreader` (Hero display headings, `54px`, weight `500`, line-height `60.48px`).
- **Colors:**
  - Zoom Brand Blue: `#0B5CFF` (`rgb(11, 92, 255)`)
  - Prism Primary Action Blue: `#0D6BDE` (`rgb(13, 107, 222)`)
  - Deep Navy Ink: `#00053D` (`rgb(0, 5, 61)`)
  - Soft Blue Tint: `#E6F0FF` (`rgb(230, 240, 255)`)
  - Workplace New Meeting Orange: `#FF742E`
  - Prism Text Primary: `#222325` (`rgb(34, 35, 37)`)
  - Prism Button Secondary Border: `#939BA4` (`rgb(147, 155, 164)`), Surface `#F1F4F6`
  - Meeting Room Canvas: `#141517` / `#1A1B1E`, Panel Surface: `#222328`, Destructive Red: `#E02828`
- **Radii & Transitions:**
  - Nav links: `border-radius: 12px`, `transition: background 0.15s`
  - Primary/Secondary buttons: `border-radius: 10px–12px`, `height: 40px–46px`
  - Inputs: `border-radius: 12px`, `height: 40px`, `border: 1px solid #C1C6CE`, focus `#0D6BDE`
  - Modals/Dropdowns: `border-radius: 16px`, elevated shadow

## 3. Execution Steps
- [x] **Step 0:** Inspect `zoom.com` and `app.zoom.us/wc/join` via Playwright, capture screenshots & CSS tokens.
- [x] **Step 1:** Initialize `STEPS.md` and workspace structure (`backend/`, `frontend/`).
- [x] **Step 2:** Implement FastAPI backend (`backend/app/`) with SQLite schema (`users`, `meetings`, `meeting_occurrences`, `meeting_participants`, `meeting_messages`), seed data, REST APIs, and WebSocket room/WebRTC signaling manager.
- [x] **Step 3:** Add and run `pytest` backend unit + integration + WebSocket tests (4/4 passed).
- [x] **Step 4:** Scaffold Next.js App Router SPA (`frontend/`) with Tailwind CSS, Google Fonts (`Inter`, `Newsreader`), reusable UI primitives, and data-driven Zoom config arrays.
- [x] **Step 5:** Implement Landing Dashboard (Top Navbar + Meet dropdown + Action Tiles + Live Clock + Upcoming/Recent Meetings), Instant Meeting, Join Meeting (ID or link validation + Display Name), and Schedule Meeting flows.
- [x] **Step 6:** Implement Live Meeting Room (`/meeting/[id]`) with local camera/mic/screen-share, multi-tab WebRTC + WebSocket sync, Participants drawer + Host Controls (Mute All, Remove), Chat drawer, Reactions, and End/Leave modal.
- [x] **Step 7:** Run Playwright E2E verification across Dashboard, Instant Create, Join Validation, Schedule, and 2-tab Live Meeting Room + Host Controls (0 console/page errors).
- [x] **Step 8:** Write comprehensive `README.md` (setup, architecture, DB schema diagram, deployment instructions for Vercel + Render/Railway) and verify clean builds.
- [x] **Step 9:** Separate `/` (`zoom.com` exact landing page replica with all 8 sections, scroll-reactive navbar, product carousel, My Notes spotlight, analyst cards, platform tabs, marquee & ratings, expanding customer stories, bento news, footer, and `Meet v` flows) from `/workspace` (Zoom Workplace Dashboard), verified via `npm run build` and Playwright E2E checks (0 console/page errors).
- [x] **Step 10:** Deep DevTools asset & geometry pass on `zoom.com` (`zoom_deep_audit.json`, `zoom_lower_assets.json`): cached official images/video/SVGs into `frontend/public/zoom-assets/`, matched exact radial hero fade, mega-menus (`Products`, `AI`, `Solutions`), typography (`Newsreader` 54px/46px/32px/20px, `Inter` 18px/16px/14px), exact bento/story/button dimensions, and fixed mega-menu pointer-events boundary; verified visually across 10 Playwright screenshots with 0 console/page errors.
- [x] **Step 11:** Final polish pass matching user screenshots: uniform `285×380` hero product cards across all 12 official cards (`Rooms`, `BrightHire`, `Virtual Agent`, `Contact Center`, `Workvivo`, `Meetings`, `My Notes`, `ZoomMate`, `AI Productivity Suite`, `Phone`, `Webinars`, `Bonsai`) with hover-only lift (`hover:-translate-y-4`), single-line `Explore products` / `Find your plan` buttons, click-only navbar menus (removed hover triggers; added Search bar dropdown, 9-dot Workplace App Launcher grid, Language selector, and `ST` Profile popover), bold/bright desktop & collapsible mobile footer, and mobile analyst report carousel; verified at `1440×900`, `768×1024`, and `390×844` with `0` console/page errors.
- [x] **Step 12:** Deep Zoom Workplace (`app.zoom.us/wc/`), `zoom.us/join`, and 4-stage live Meeting Room fidelity pass:
  - Added `WorkplaceShell` (`52px` white top bar + `64px` left icon rail) shared between `/workspace` and `/meeting/[id]`.
  - Updated `/join` to match `https://zoom.us/join` (`360px` centered form, audio/video checkboxes, validation, legal copy, H.323 link).
  - Updated `/meeting/[id]` and `useMeetingRoom.ts` (`skipMedia` support) to replicate Zoom's exact 4-stage launch flow: Stage A dark `#222222` `"Joining Meeting..."` spinner -> Stage B `"Do you want people to see you in the meeting?"` modal + `"Introducing My Notes"` card -> Stage C Guest `PreJoinLobby` (for unauthenticated invite links) -> Stage D dark meeting canvas with square `#007B83` avatar tiles, split-chevron `MeetingControlsBar`, `HostToolsDrawer` (Wait Room / Lock Meeting / Participant Permissions / Mute All), `React` popover, `More` popover, `ParticipantsDrawer`, and `ChatDrawer` (`Continue the Conversation` card + `Meeting Group Chat`).
  - Fixed `Modal.tsx` (`max-h-[90vh]` flex column + scrollable body) and `ScheduleModal.tsx` spacing so footer action buttons remain unclipped; verified via `pytest -v` (4/4), `npx tsc --noEmit`, `npm run build`, and multi-tab Playwright E2E + screenshot audit (`0` console/page errors).
- [x] **Step 13:** Live side-by-side Zoom comparison & final polish:
  - Resized `ZoomLogo` wordmark (`112×23`, tight `viewBox="0 4.5 100.5 20.5"`) and Hero cards (`296×395` on desktop).
  - Built dedicated `/meeting/schedule` matching live signed-in `zoom.us/meeting/schedule` (`40px` `#00031F` utility bar, `300px` `#F7F7FA` sidebar with `New` badges & `Upgrade to Pro` pill, all 18 sections, `DM Sans` / `"Almaden Sans"` fallback `--font-portal`, sticky white `80px` Save/Cancel bar, `#39394D` footer) + SQLite persistence & post-save summary.
  - Matched `/join` directly to signed-in `zoom.us/join` screenshot (`border-[#4B96F1]` input, `rgba(82,82,128,0.09)` disabled button, H.323 modal, support bubble) routing validated meetings into `PreJoinLobby` with `prefill` support so users always enter/confirm their display name before joining.
  - Created reusable `ProfilePopover` (`Profile`, `Settings`, `Plans and billing`, expandable `Help`, `Add account`, `Sign out`, `Get more from Zoom` promo card, `Download the Zoom app`) shared across `/join` and `/meeting/schedule`.
  - Upgraded `MeetingTopBar` (interactive `ShieldCheck`, localStorage `My Notes`, `Zoom AI Companion`, `Calendar` popovers) and `MeetingControlsBar` (icon-only red danger tint with white labels, split-chevron Audio/Video/Share popovers, bordered-circle `More` popover, octagonal red `End` button).
  - Verified full 3-participant WebSocket room (`Host + 2 Guests`), `Mute All`, `Remove Participant`, live chat sync, `End Meeting for All`, `pytest`, `tsc`, and `next build` (`0` errors).
- [x] **Step 14:** Full Zoom Workplace (`app.zoom.us/wc/`) sub-page parity, Quality Feedback Modal, and functional Host Admin Controls:
  - Added [QualityFeedbackModal.tsx](frontend/src/components/dashboard/QualityFeedbackModal.tsx) (`"How was your Zoom meeting quality?"`, Great/Had Issues, issue tag selection) shown on `/workspace?ended=1` when leaving or ending a meeting.
  - Upgraded `WorkplaceShell.tsx` (`bg-[#F7F7FA]` rail + white active pill, `rounded-tl-[12px]` white canvas frame, 10-item `More` app launcher grid, `ProfilePopover`), `SettingsModal` (`General`, `Audio`, `Video`, `Chat`, `My account` tabs), `WorkplaceHomeView`, `WorkplaceChatView`, `WorkplaceMeetingsView`, `WorkplaceContactsView`, and `WorkplaceResourcesView`.
  - Wired remaining live Meeting Admin Controls (`waiting_room`, `lock_meeting`, `allow_unmute`, `allow_video`, `allow_chat`, `allow_rename`, `Turn all off`) end-to-end across FastAPI `RoomConnectionManager`, WebSocket events (`host_controls_update` / `host_controls_updated`), `join_meeting` lock guard (`403`), and `ChatDrawer` / `useMeetingRoom.ts`; verified with `pytest -v` (5/5 passed), `tsc`, `next build`, and Playwright screenshots across all Workplace tabs.
- [x] **Step 15:** Bonus User Authentication (`Login` / `Signup`) + Seamless Default-User Mode + Render Build Fix + Full E2E Lifecycle Verification:
  - Added PBKDF2-SHA256 password hashing & HMAC-SHA256 signed bearer tokens (`backend/app/auth.py`), `User.password_hash` column + idempotent SQLite `ALTER TABLE` migration (`database.py`), seeded demo password `"Zoom@2026"` for `Shivam Thakur`, and `/api/auth/signup`, `/api/auth/login`, `/api/auth/me` (`backend/app/routers/auth.py`). Unauthenticated requests seamlessly fall back to the default user (`Shivam Thakur`) so zero login screen blocks instant evaluation.
  - Built `/signin` (`frontend/src/app/signin/page.tsx`) with `Sign In` / `Sign Up` mode sync via `useSearchParams`, demo credential autofill, `"Continue as Default User"` fallback, and wired `ProfilePopover` (`Add account` -> `/signin?mode=signup`, `Sign out` -> clears bearer token & opens `/signin`), plus `Authorization: Bearer` header injection in `frontend/src/lib/api.ts`.
  - Added Render Python version pin (`backend/.python-version` `3.12.8` and `PYTHON_VERSION` in `backend/render.yaml`) to avoid Rust/maturin builds on Python 3.14.
  - Verified full end-to-end flows via `pytest -v` (6/6 passed), `npx tsc --noEmit`, `npm run build`, and Playwright E2E covering Sign Up -> Sign out -> Sign In -> Default User restore -> `/meeting/schedule` -> Upcoming listing -> Start meeting -> Guest `/join` via invite URL -> Live Host Controls (`Turn all off` disables guest chat; `Lock meeting` blocks late joiner with `403`) -> End Meeting for All -> Feedback modal -> Moved to Recent Meetings -> Tablet (`768×1024`) & Mobile (`390×844`) responsive checks (`0` console/page/overflow errors).
- [x] **Step 16:** Side-by-side live `zoom.com` & `zoom.us` polish pass + Portal `/meetings` & `/meetings/[id]` flow:
  - Updated `LandingNavbar.tsx` (`Sign In` icon/link, `Contact Sales` button + interactive Request a Demo modal, `Open Workplace` CTA pill), repositioned `"Trusted by millions. Built for you."` (`TrustedLogosStrip`) directly below the Hero carousel, added the rotating CSS Houdini conic-gradient border beam (`.zoom-tab-active-beam`) on active Platform tabs (`Collaboration`, etc.), enabled smooth hover expansion + solid `#0B5CFF` hover arrow + full Case Study modal on Customer Stories (`TheShareCo` interlocking wave mark & quote), wired News Bento cards and `"See what Zoom can do for your business"` CTA buttons to open in new tabs (`target="_blank"`), added footer social icons (`LinkedIn`, `Facebook`, `X`, `YouTube`, `Instagram`), and added interactive `ZoomVirtualAgent` bottom-right.
  - Extracted shared `ZoomPortalLayout.tsx` (fixing `Plans & Pricing` default color `#4E5566`, `14px` regular nav typography, circular user avatar, and `#F7F7FA` sidebar), built `/meetings` (`My Meetings` with Upcoming/Previous/Personal Room/Templates tabs) and `/meetings/[id]` (`My Meetings > Manage "<Topic>"` with `Details`/`Attachments`, `Passcode Show/Hide`, `Invite Link`, Google/Outlook `.ics`/Yahoo Calendar exports, `Start`, `Copy Invitation`, `Edit`, `Delete`, `Save as Template`), and wired `/meeting/schedule` Save -> redirect directly to `/meetings/[id]`.
