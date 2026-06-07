from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.schemas.auth import LoginRequest, TokenResponse
from app.schemas.user import UserCreate, UserResponse
from app.services.auth import authenticate_user, register_user
from app.utils.dependencies import get_db

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/register", response_model=UserResponse, status_code=201)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register a new user account (forces developer role)."""
    user = register_user(
        db=db,
        name=user_data.name,
        email=user_data.email,
        password=user_data.password,
        role="developer"
    )
    return user


@router.post("/login", response_model=TokenResponse)
def login(login_data: LoginRequest, db: Session = Depends(get_db)):
    """Login with email and password to get JWT token."""
    result = authenticate_user(db=db, login_data=login_data)
    return result
 