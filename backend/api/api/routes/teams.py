from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from api.dependencies import get_current_active_user
from api.models import User

router = APIRouter()

teams_db = []
team_members_db = []


def from_datetime_now():
    return datetime.now(timezone.utc).isoformat()


class TeamMemberResponse(BaseModel):
    id: int
    name: str
    role: str
    status: str
    skills: list[str]
    availability: str


class TeamResponse(BaseModel):
    id: int
    name: str
    team_type: str
    status: str
    current_incident: Optional[str] = None
    members: list[TeamMemberResponse] = []


@router.get("")
async def list_teams(
    status: Optional[str] = Query(None),
    team_type: Optional[str] = Query(None),
    limit: int = Query(100, le=500),
    current_user: User = Depends(get_current_active_user),
):
    results = teams_db
    if status:
        results = [t for t in results if t.get("status") == status]
    if team_type:
        results = [t for t in results if t.get("team_type") == team_type]
    
    for team in results:
        team["members"] = [m for m in team_members_db if m.get("team_id") == team.get("id")]
    
    return results[:limit]


@router.get("/{team_id}")
async def get_team(
    team_id: int,
    current_user: User = Depends(get_current_active_user),
):
    team = next((t for t in teams_db if t.get("id") == team_id), None)
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    team["members"] = [m for m in team_members_db if m.get("team_id") == team_id]
    return team


@router.post("")
async def create_team(
    name: str,
    team_type: str,
    member_ids: list[int] = [],
    current_user: User = Depends(get_current_active_user),
):
    team = {
        "id": len(teams_db) + 1,
        "name": name,
        "team_type": team_type,
        "status": "active",
        "current_incident": None,
        "created_at": from_datetime_now(),
    }
    teams_db.append(team)
    return team


@router.patch("/{team_id}")
async def update_team(
    team_id: int,
    name: Optional[str] = None,
    team_type: Optional[str] = None,
    status: Optional[str] = None,
    current_incident: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
):
    team = next((t for t in teams_db if t.get("id") == team_id), None)
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    
    if name:
        team["name"] = name
    if team_type:
        team["team_type"] = team_type
    if status:
        team["status"] = status
    if current_incident is not None:
        team["current_incident"] = current_incident
    
    return team


@router.delete("/{team_id}")
async def delete_team(
    team_id: int,
    current_user: User = Depends(get_current_active_user),
):
    team = next((t for t in teams_db if t.get("id") == team_id), None)
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    team["status"] = "deleted"
    return None