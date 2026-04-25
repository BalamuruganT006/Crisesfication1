from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field

from api.dependencies import get_current_active_user
from api.models import User

router = APIRouter()

alerts_db = []


def from_datetime_now():
    return datetime.now(timezone.utc).isoformat()


class AlertStatusResponse(BaseModel):
    id: int
    title: str
    level: str
    status: str
    created_at: str


@router.get("")
async def list_alerts(
    level: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    limit: int = Query(100, le=500),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_active_user),
):
    results = alerts_db
    if level:
        results = [a for a in results if a.get("level") == level]
    if status:
        results = [a for a in results if a.get("status") == status]
    return results[offset:offset+limit]


@router.get("/{alert_id}")
async def get_alert(
    alert_id: int,
    current_user: User = Depends(get_current_active_user),
):
    alert = next((a for a in alerts_db if a.get("id") == alert_id), None)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    return alert


@router.post("")
async def create_alert(
    title: str,
    description: Optional[str] = None,
    level: str = "info",
    area: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
):
    alert = {
        "title": title,
        "description": description,
        "level": level,
        "area": area,
        "status": "active",
        "issued_by": current_user.id,
        "created_at": from_datetime_now(),
        "updated_at": from_datetime_now(),
    }
    alert["id"] = len(alerts_db) + 1
    alerts_db.append(alert)
    return alert


@router.patch("/{alert_id}")
async def update_alert(
    alert_id: int,
    title: Optional[str] = None,
    description: Optional[str] = None,
    level: Optional[str] = None,
    area: Optional[str] = None,
    status: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
):
    alert = next((a for a in alerts_db if a.get("id") == alert_id), None)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    if title:
        alert["title"] = title
    if description:
        alert["description"] = description
    if level:
        alert["level"] = level
    if area:
        alert["area"] = area
    if status:
        alert["status"] = status
    alert["updated_at"] = from_datetime_now()
    return alert


@router.delete("/{alert_id}")
async def delete_alert(
    alert_id: int,
    current_user: User = Depends(get_current_active_user),
):
    alert = next((a for a in alerts_db if a.get("id") == alert_id), None)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert["status"] = "deleted"
    return None