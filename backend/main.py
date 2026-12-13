"""FastAPI entrypoint for the Zoom Clone backend."""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import database
from app.config import CORS_ORIGINS
from app.routers import auth, meetings, users, ws
from app.seed import seed_database


@asynccontextmanager
async def lifespan(_app: FastAPI):
    database.init_db()
    db = database.SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="Zoom Workplace Clone API",
    version="1.0.0",
    description="FastAPI + SQLite + WebSocket signaling backend for Zoom Video Conferencing Clone.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS if "*" not in CORS_ORIGINS else ["*"],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(meetings.router)
app.include_router(ws.router)


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "zoom-clone-api"}
