from app.pagination import get_pagination
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectResponse, ProjectListResponse
from app.services.project import create_project, get_projects, update_project, delete_project
from app.utils.dependencies import get_db, get_current_user, require_admin
from app.models.user import User

router = APIRouter(prefix="/api/projects", tags=["Projects"])


@router.post("/", response_model=ProjectResponse, status_code=201)
def create_new_project(
    project_data: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """Create a new project (admin only)."""
    return create_project(db=db, project_data=project_data, user_id=current_user.id)


@router.get("/", response_model=ProjectListResponse)
def list_projects(
    pagination = Depends(get_pagination),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all projects with pagination (developers see only projects containing their assigned tasks)."""
    return get_projects(db=db, current_user=current_user, page=pagination.page, size=pagination.size)


@router.put("/{project_id}", response_model=ProjectResponse)
def update_existing_project(
    project_id: int,
    project_data: ProjectUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """Update a project (admin only)."""
    return update_project(db=db, project_id=project_id, project_data=project_data, current_user=current_user)


@router.delete("/{project_id}")
def delete_existing_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """Delete a project (admin only)."""
    return delete_project(db=db, project_id=project_id, current_user=current_user)
