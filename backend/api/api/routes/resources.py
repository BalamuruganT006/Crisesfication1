from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from api.dependencies import get_current_active_user
from api.models import User

router = APIRouter()

resources_db = []


def from_datetime_now():
    return datetime.now(timezone.utc).isoformat()


@router.get("")
async def list_resources(
    resource_type: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    limit: int = Query(100, le=500),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_active_user),
):
    results = resources_db
    if resource_type:
        results = [r for r in results if r.get("resource_type") == resource_type]
    if status:
        results = [r for r in results if r.get("status") == status]
    return results[offset:offset+limit]


@router.get("/{resource_id}")
async def get_resource(
    resource_id: int,
    current_user: User = Depends(get_current_active_user),
):
    resource = next((r for r in resources_db if r.get("id") == resource_id), None)
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    return resource


@router.post("")
async def create_resource(
    name: str,
    resource_type: str,
    quantity: int = 1,
    latitude: Optional[float] = None,
    longitude: Optional[float] = None,
    current_user: User = Depends(get_current_active_user),
):
    resource = {
        "name": name,
        "resource_type": resource_type,
        "quantity": quantity,
        "latitude": latitude,
        "longitude": longitude,
        "status": "available",
        "created_at": from_datetime_now(),
    }
    resource["id"] = len(resources_db) + 1
    resources_db.append(resource)
    return resource


@router.patch("/{resource_id}")
async def update_resource(
    resource_id: int,
    name: Optional[str] = None,
    quantity: Optional[int] = None,
    status: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
):
    resource = next((r for r in resources_db if r.get("id") == resource_id), None)
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    if name:
        resource["name"] = name
    if quantity:
        resource["quantity"] = quantity
    if status:
        resource["status"] = status
    return resource


@router.delete("/{resource_id}")
async def delete_resource(
    resource_id: int,
    current_user: User = Depends(get_current_active_user),
):
    resource = next((r for r in resources_db if r.get("id") == resource_id), None)
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    resources_db.remove(resource)
    return None