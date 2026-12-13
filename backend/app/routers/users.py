"""User profile endpoints for the assumed logged-in Zoom Workplace user."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import resolve_current_user
from app.database import get_db
from app.models import User
from app.schemas import UserResponse, UserUpdate
from app.services import meeting_service

router = APIRouter(prefix="/api/users", tags=["users"])


@router.get("/me", response_model=UserResponse)
def get_current_user(user: User = Depends(resolve_current_user)):
    return meeting_service.serialize_user(user)


@router.patch("/me", response_model=UserResponse)
def update_current_user(
    payload: UserUpdate,
    user: User = Depends(resolve_current_user),
    db: Session = Depends(get_db),
):
    if payload.first_name is not None:
        user.first_name = payload.first_name.strip()
    if payload.last_name is not None:
        user.last_name = payload.last_name.strip()
    if payload.display_name is not None:
        user.display_name = payload.display_name.strip()
    else:
        user.display_name = f"{user.first_name} {user.last_name}".strip()
    parts = [p[0].upper() for p in user.display_name.split() if p]
    if parts:
        user.avatar_initials = "".join(parts[:2])
    if payload.timezone is not None:
        user.timezone = payload.timezone
    db.commit()
    db.refresh(user)
    return meeting_service.serialize_user(user)
