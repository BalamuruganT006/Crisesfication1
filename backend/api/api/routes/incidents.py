from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field

from api.dependencies import get_current_active_user
from api.models import User

router = APIRouter()

incidents_db = []


def from_datetime_now():
    return datetime.now(timezone.utc).isoformat()


@router.get("")
async def list_incidents(
    priority: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    limit: int = Query(100, le=500),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_active_user),
):
    results = incidents_db
    if priority:
        results = [i for i in results if i.get("priority") == priority]
    if status:
        results = [i for i in results if i.get("status") == status]
    return results[offset:offset+limit]


@router.get("/{incident_id}")
async def get_incident(
    incident_id: int,
    current_user: User = Depends(get_current_active_user),
):
    incident = next((i for i in incidents_db if i.get("id") == incident_id), None)
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    return incident


@router.post("")
async def create_incident(
    title: str,
    description: Optional[str] = None,
    incident_type: str = "other",
    priority: str = "medium",
    latitude: float = 0.0,
    longitude: float = 0.0,
    address: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
):
    incident = {
        "title": title,
        "description": description,
        "incident_type": incident_type,
        "priority": priority,
        "status": "reported",
        "latitude": latitude,
        "longitude": longitude,
        "address": address,
        "reporter_id": current_user.id,
        "trust_score": 50.0,
        "created_at": from_datetime_now(),
        "updated_at": from_datetime_now(),
    }
    incident["id"] = len(incidents_db) + 1
    incidents_db.append(incident)
    return incident


@router.patch("/{incident_id}")
async def update_incident(
    incident_id: int,
    title: Optional[str] = None,
    description: Optional[str] = None,
    priority: Optional[str] = None,
    status: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
):
    incident = next((i for i in incidents_db if i.get("id") == incident_id), None)
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    if title:
        incident["title"] = title
    if description:
        incident["description"] = description
    if priority:
        incident["priority"] = priority
    if status:
        incident["status"] = status
    incident["updated_at"] = from_datetime_now()
    return incident


@router.delete("/{incident_id}")
async def delete_incident(
    incident_id: int,
    current_user: User = Depends(get_current_active_user),
):
    incident = next((i for i in incidents_db if i.get("id") == incident_id), None)
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    incidents_db.remove(incident)
    return None