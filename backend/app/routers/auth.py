"""Authentication endpoints (Signup, Login, Session Check) for Zoom Workplace."""

import random
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import (
    create_access_token,
    hash_password,
    resolve_current_user,
    verify_password,
)
from app.database import get_db
from app.models import User
from app.schemas import AuthLoginRequest, AuthResponse, AuthSignupRequest, UserResponse
from app.services import meeting_service

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _generate_unique_pmi(db: Session) -> str:
    for _ in range(25):
        candidate = f"7{random.randint(100000000, 999999999)}"
        if not db.scalar(select(User.id).where(User.pmi == candidate)):
            return candidate
    raise HTTPException(status_code=500, detail="Unable to allocate unique PMI")


@router.post("/signup", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def signup(payload: AuthSignupRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    if "@" not in email:
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")
    existing = db.scalar(select(User).where(User.email == email))
    if existing:
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    first = payload.first_name.strip()
    last = payload.last_name.strip()
    display = f"{first} {last}".strip()
    parts = [p[0].upper() for p in display.split() if p]
    initials = "".join(parts[:2]) or "ZU"

    user = User(
        email=email,
        password_hash=hash_password(payload.password),
        first_name=first,
        last_name=last or "User",
        display_name=display,
        avatar_initials=initials,
        avatar_color="#007B83",
        pmi=_generate_unique_pmi(db),
        account_type="pro",
        timezone=payload.timezone or "Asia/Kolkata",
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id)
    return AuthResponse(access_token=token, user=meeting_service.serialize_user(user))


@router.post("/login", response_model=AuthResponse)
def login(payload: AuthLoginRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    user = db.scalar(select(User).where(User.email == email))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = create_access_token(user.id)
    return AuthResponse(access_token=token, user=meeting_service.serialize_user(user))


@router.get("/me", response_model=UserResponse)
def auth_me(current_user: User = Depends(resolve_current_user)):
    return meeting_service.serialize_user(current_user)
