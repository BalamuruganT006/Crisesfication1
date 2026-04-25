import os
from typing import Optional

from fastapi import Depends, HTTPException, Query, status
from pydantic import BaseModel, EmailStr, Field

from api.dependencies import db, get_current_active_user, settings
from api.models import User


class AlertCreate(BaseModel):
    title: str = Field(..., min_length=1)
    description: Optional[str] = None
    level: str
    area: Optional[str] = None


class AlertUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    level: Optional[str] = None
    area: Optional[str] = None
    status: Optional[str] = None


class AlertResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    level: str
    area: Optional[str]
    status: str
    issued_by: Optional[int]
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


alerts_db = []


def from_datetime_now():
    from datetime import datetime, timezone
    return datetime.now(timezone.utc).isoformat()


async def get_alerts(
    level: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    limit: int = Query(100),
    offset: int = Query(0),
    current_user: User = Depends(get_current_active_user),
):
    results = db.list(alerts_db, level=level, status=status)
    return results[offset:offset+limit]


async def get_alert(
    alert_id: int,
    current_user: User = Depends(get_current_active_user),
):
    alert = db.get(alerts_db, alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    return alert


async def create_alert(
    alert_data: AlertCreate,
    current_user: User = Depends(get_current_active_user),
):
    alert = {
        "title": alert_data.title,
        "description": alert_data.description,
        "level": alert_data.level,
        "area": alert_data.area,
        "status": "active",
        "issued_by": current_user.id,
        "created_at": from_datetime_now(),
        "updated_at": from_datetime_now(),
    }
    db.add(alerts_db, alert)
    alerts_db.append(alert)
    return alert


async def update_alert(
    alert_id: int,
    alert_data: AlertUpdate,
    current_user: User = Depends(get_current_active_user),
):
    alert = db.get(alerts_db, alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    for field, value in alert_data.model_dump(exclude_unset=True).items():
        alert[field] = value
    alert["updated_at"] = from_datetime_now()
    return alert


async def delete_alert(
    alert_id: int,
    current_user: User = Depends(get_current_active_user),
):
    alert = db.get(alerts_db, alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert["status"] = "deleted"
    return None