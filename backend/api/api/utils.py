from datetime import datetime, timedelta, timezone
from typing import Optional

import httpx
from jose import jwt

from api.config import settings
from api.models import Alert, User


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(
            minutes=settings.access_token_expire_minutes
        )
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.secret_key, algorithm=settings.algorithm)
    return encoded_jwt


async def authenticate_user(db, username: str, password: str) -> Optional[User]:
    from sqlalchemy import select
    from sqlalchemy.ext.asyncio import AsyncSession

    result = await db.execute(
        select(User).where(
            (User.email == username) | (User.username == username)
        )
    )
    user = result.scalar_one_or_none()
    if not user:
        return None
    from passlib.hash import bcrypt
    if not bcrypt.verify(password, user.hashed_password):
        return None
    return user


async def send_notification(alert: Alert) -> None:
    async with httpx.AsyncClient() as client:
        try:
            await client.post(
                f"{settings.openews_url}/api/alerts",
                json={
                    "title": alert.title,
                    "description": alert.description,
                    "level": alert.level.value,
                    "area": alert.area,
                },
                timeout=30.0,
            )
        except Exception:
            pass


async def sync_with_ushahidi() -> None:
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                f"{settings.ushahidi_url}/api/v3/posts",
                params={"format": "json"},
                timeout=30.0,
            )
            if response.status_code == 200:
                return response.json()
        except Exception:
            pass
    return []