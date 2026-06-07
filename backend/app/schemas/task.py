from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime
from app.models.task import TaskStatus


class TaskCreate(BaseModel):
    """Schema for creating a new task."""
    title: str
    description: Optional[str] = None
    status: TaskStatus = TaskStatus.todo
    project_id: int
    assigned_to: Optional[int] = None
    due_date: Optional[date] = None


class TaskAssign(BaseModel):
    """Schema for assigning a task to a user."""
    assigned_to: int


class TaskStatusUpdate(BaseModel):
    """Schema for updating task status."""
    status: TaskStatus


class TaskResponse(BaseModel):
    """Schema for task response."""
    id: int
    title: str
    description: Optional[str] = None
    status: TaskStatus
    project_id: int
    assigned_to: Optional[int] = None
    due_date: Optional[date] = None
    created_at: datetime
    updated_at: datetime
    assignee_name: Optional[str] = None
    project_name: Optional[str] = None

    class Config:
        from_attributes = True


class TaskListResponse(BaseModel):
    """Schema for paginated task list."""
    items: list[TaskResponse]
    total: int
    page: int
    size: int
