from app.pagination import get_pagination
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.schemas.task import TaskCreate, TaskResponse, TaskListResponse, TaskAssign, TaskStatusUpdate
from app.services.task import create_task, assign_task, update_task_status, get_tasks
from app.utils.dependencies import get_db, get_current_user, require_admin
from app.models.user import User

router = APIRouter(prefix="/api/tasks", tags=["Tasks"])


@router.post("/", response_model=TaskResponse, status_code=201)
def create_new_task(
    task_data: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """Create a new task within a project (admin only)."""
    return create_task(db=db, task_data=task_data, current_user=current_user)


@router.get("/", response_model=TaskListResponse)
def list_tasks(
    pagination = Depends(get_pagination),
    project_id: Optional[int] = Query(None, description="Filter by project ID"),
    status: Optional[str] = Query(None, description="Filter by status (todo, in_progress, done)"),
    assigned_to: Optional[int] = Query(None, description="Filter by assigned user ID"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List tasks with optional filters and pagination (developers see only tasks assigned to them)."""
    if current_user.role.value == "developer":
        assigned_to = current_user.id

    return get_tasks(
        db=db,
        page=pagination.page,
        size=pagination.size,
        project_id=project_id,
        status_filter=status,
        assigned_to=assigned_to
    )


@router.put("/{task_id}/assign", response_model=TaskResponse)
def assign_task_to_user(
    task_id: int,
    assign_data: TaskAssign,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """Assign a task to a user (admin only)."""
    return assign_task(db=db, task_id=task_id, assign_data=assign_data)


@router.put("/{task_id}/status", response_model=TaskResponse)
def update_status(
    task_id: int,
    status_data: TaskStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update a task's status (developers can only update tasks assigned to them)."""
    return update_task_status(db=db, task_id=task_id, status_data=status_data, current_user=current_user)
