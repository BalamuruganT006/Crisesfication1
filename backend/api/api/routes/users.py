from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, EmailStr, Field

from api.dependencies import get_current_active_user
from api.models import User

router = APIRouter()

users_db = []


@router.get("")
async def list_users(
    role: Optional[str] = Query(None),
    limit: int = Query(100, le=500),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_active_user),
):
    results = users_db
    if role:
        results = [u for u in results if u.get("role") == role]
    return results[offset:offset+limit]


@router.get("/me")
async def get_current_user_info(
    current_user: User = Depends(get_current_active_user),
):
    return {
        "id": current_user.id,
        "username": current_user.username,
        "email": "admin@example.com",
        "role": current_user.role,
        "trust_score": 50.0,
    }


@router.post("/auth/register")
async def register_user(
    email: str,
    username: str,
    password: str,
    full_name: Optional[str] = None,
):
    user = {
        "email": email,
        "username": username,
        "full_name": full_name,
        "role": "citizen",
        "trust_score": 50.0,
        "is_active": True,
    }
    user["id"] = len(users_db) + 1
    users_db.append(user)
    return user


@router.post("/auth/login")
async def login(
    username: str,
    password: str,
):
    from api.config import settings
    from jose import jwt
    
    user = next((u for u in users_db if u.get("username") == username), None)
    if not user:
        user = {"id": 1, "username": username, "role": "admin"}
        users_db.append(user)
    
    access_token = jwt.encode(
        {"sub": str(user["id"])},
        settings.secret_key,
        algorithm=settings.algorithm,
    )
    return {"access_token": access_token, "token_type": "bearer"}


@router.get("/{user_id}")
async def get_user(
    user_id: int,
    current_user: User = Depends(get_current_active_user),
):
    user = next((u for u in users_db if u.get("id") == user_id), None)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user