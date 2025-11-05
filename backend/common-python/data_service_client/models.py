"""
Pydantic models for Data Service API
"""

from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
import uuid


class UserProfile(BaseModel):
    """User profile model matching the data service schema"""

    client_id: uuid.UUID
    last_updated: datetime
    full_name: str
    email: EmailStr
    phone: Optional[str] = None
    notes: Optional[str] = None

    class Config:
        json_schema_extra = {
            "example": {
                "client_id": "a82d9eec-a11c-4480-aec6-3b75ffae0511",
                "last_updated": "2025-11-04T12:00:00Z",
                "full_name": "John Doe",
                "email": "john.doe@example.com",
                "phone": "+1-555-0123",
                "notes": "Example user profile"
            }
        }


class UserProfileUpdate(BaseModel):
    """User profile update model - excludes read-only fields"""

    full_name: str
    email: EmailStr
    phone: Optional[str] = None
    notes: Optional[str] = None

    class Config:
        json_schema_extra = {
            "example": {
                "full_name": "John Doe",
                "email": "john.doe@example.com",
                "phone": "+1-555-0123",
                "notes": "Updated profile information"
            }
        }
