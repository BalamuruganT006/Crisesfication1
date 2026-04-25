from dataclasses import dataclass as Dataclass
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class AlertBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None


class AlertCreate(AlertBase):
    level: str
    area: Optional[str] = None


class AlertUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    level: Optional[str] = None
    area: Optional[str] = None
    status: Optional[str] = None


class AlertResponse(AlertBase):
    id: int
    level: str
    area: Optional[str] = None
    status: str
    issued_by: Optional[int] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class IncidentBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None


class IncidentCreate(IncidentBase):
    incident_type: str
    priority: str = "medium"
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    address: Optional[str] = None


class IncidentUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    assigned_to: Optional[int] = None


class IncidentResponse(IncidentBase):
    id: int
    incident_type: str
    priority: str
    status: str
    latitude: float
    longitude: float
    address: Optional[str] = None
    reporter_id: int
    assigned_to: Optional[int] = None
    trust_score: float
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ResourceBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    resource_type: str


class ResourceCreate(ResourceBase):
    quantity: int = Field(default=1, ge=1)
    latitude: Optional[float] = None
    longitude: Optional[float] = None


class ResourceUpdate(BaseModel):
    name: Optional[str] = None
    quantity: Optional[int] = None
    status: Optional[str] = None
    incident_id: Optional[int] = None
    assigned_to: Optional[int] = None


class ResourceResponse(ResourceBase):
    id: int
    quantity: int
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    status: str
    incident_id: Optional[int] = None
    assigned_to: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


class UserBase(BaseModel):
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=100)
    full_name: Optional[str] = None
    phone: Optional[str] = None


class UserCreate(UserBase):
    password: str = Field(..., min_length=8)


class UserResponse(UserBase):
    id: int
    role: str
    trust_score: float
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str = Field(..., alias="access_token")
    token_type: str = "bearer"

    class Config:
        populate_by_name = True