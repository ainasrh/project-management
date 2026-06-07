from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.user import User
from app.schemas.user import UserCreate
from app.utils.security import hash_password


def create_user(db: Session, user_data: UserCreate) -> User:
    """Create a new user (admin only operation)."""
    # Check if email already exists
    existing = db.query(User).filter(User.email == user_data.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    new_user = User(
        name=user_data.name,
        email=user_data.email,
        password=hash_password(user_data.password),
        role=user_data.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


def get_users(db: Session, page: int = 1, size: int = 10) -> dict:
    """Get paginated list of users."""
    # Calculate offset
    offset = (page - 1) * size

    # Get total count
    total = db.query(User).count()

    # Get paginated users
    users = db.query(User).offset(offset).limit(size).all()

    return {
        "items": users,
        "total": total,
        "page": page,
        "size": size
    }


def get_user_by_id(db: Session, user_id: int) -> User:
    """Get a single user by ID."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    return user
