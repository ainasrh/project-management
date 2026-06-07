from app.pagination import get_pagination
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.schemas.user import UserCreate, UserResponse, UserListResponse
from app.services.user import create_user, get_users
from app.utils.dependencies import get_db, get_current_user, require_admin
from app.models.user import User

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.post("/", response_model=UserResponse, status_code=201)
def create_new_user(
    user_data: UserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """Create a new user (admin only)."""
    return create_user(db=db, user_data=user_data)


@router.get("/", response_model=UserListResponse)
def list_users(
    pagination = Depends(get_pagination),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """List all users with pagination (admin only)."""
    return get_users(db=db, page=pagination.page, size=pagination.size)
