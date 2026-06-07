from pydantic import BaseModel, EmailStr
from typing import Optional
from app.models.user import UserRole


class UserCreate(BaseModel):
    """Schema for creating a new user."""
    name: str
    email: EmailStr
    password: str
    role: UserRole = UserRole.developer


class UserResponse(BaseModel):
    """Schema for user response (no password)."""
    id: int
    name: str
    email: str
    role: UserRole

    class Config:
        from_attributes = True


class UserListResponse(BaseModel):
    """Schema for paginated user list."""
    items: list[UserResponse]
    total: int
    page: int
    size: int
