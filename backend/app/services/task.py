from app.pagination import get_pagination
from sqlalchemy.orm import Session
from fastapi import HTTPException, status,Depends
from typing import Optional
from app.models.task import Task, TaskStatus
from app.models.user import User
from app.models.project import Project
from app.schemas.task import TaskCreate, TaskAssign, TaskStatusUpdate


def create_task(db: Session, task_data: TaskCreate, current_user: User) -> dict:
    """Create a new task within a project."""
    # Verify project exists
    project = db.query(Project).filter(Project.id == task_data.project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )

    # Verify assignee exists if provided
    assignee_name = None
    if task_data.assigned_to:
        assignee = db.query(User).filter(User.id == task_data.assigned_to).first()
        if not assignee:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Assigned user not found"
            )
        assignee_name = assignee.name

    new_task = Task(
        title=task_data.title,
        description=task_data.description,
        status=task_data.status,
        project_id=task_data.project_id,
        assigned_to=task_data.assigned_to,
        due_date=task_data.due_date
    )
    db.add(new_task)
    db.commit()
    db.refresh(new_task)

    return {
        "id": new_task.id,
        "title": new_task.title,
        "description": new_task.description,
        "status": new_task.status,
        "project_id": new_task.project_id,
        "assigned_to": new_task.assigned_to,
        "due_date": new_task.due_date,
        "created_at": new_task.created_at,
        "updated_at": new_task.updated_at,
        "assignee_name": assignee_name,
        "project_name": project.name
    }


def assign_task(db: Session, task_id: int, assign_data: TaskAssign) -> dict:
    """Assign a task to a user."""
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    # Verify assignee exists
    assignee = db.query(User).filter(User.id == assign_data.assigned_to).first()
    if not assignee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    task.assigned_to = assign_data.assigned_to
    db.commit()
    db.refresh(task)

    project = db.query(Project).filter(Project.id == task.project_id).first()

    return {
        "id": task.id,
        "title": task.title,
        "description": task.description,
        "status": task.status,
        "project_id": task.project_id,
        "assigned_to": task.assigned_to,
        "due_date": task.due_date,
        "created_at": task.created_at,
        "updated_at": task.updated_at,
        "assignee_name": assignee.name,
        "project_name": project.name if project else None
    }


def update_task_status(db: Session, task_id: int, status_data: TaskStatusUpdate, current_user: User) -> dict:
    """Update a task's status."""
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    # Developers can only update status of tasks assigned to them
    if current_user.role.value == "developer" and task.assigned_to != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update the status of tasks assigned to you"
        )

    task.status = status_data.status
    db.commit()
    db.refresh(task)

    assignee = db.query(User).filter(User.id == task.assigned_to).first() if task.assigned_to else None
    project = db.query(Project).filter(Project.id == task.project_id).first()

    return {
        "id": task.id,
        "title": task.title,
        "description": task.description,
        "status": task.status,
        "project_id": task.project_id,
        "assigned_to": task.assigned_to,
        "due_date": task.due_date,
        "created_at": task.created_at,
        "updated_at": task.updated_at,
        "assignee_name": assignee.name if assignee else None,
        "project_name": project.name if project else None
    }


def get_tasks(
    db: Session,
    page: int = 1,
    size: int = 10,
    project_id: Optional[int] = None,
    status_filter: Optional[str] = None,
    assigned_to: Optional[int] = None
) -> dict:
    """Get paginated list of tasks with optional filters."""
    query = db.query(Task)

    # Apply filters
    if project_id:
        query = query.filter(Task.project_id == project_id)
    if status_filter:
        query = query.filter(Task.status == status_filter)
    if assigned_to:
        query = query.filter(Task.assigned_to == assigned_to)

    # Get total count with filters
    total = query.count()

    # Get paginated results
    offset = (page - 1) * size
    tasks = query.offset(offset).limit(size).all()

    # Build response with extra info
    items = []
    for task in tasks:
        assignee = db.query(User).filter(User.id == task.assigned_to).first() if task.assigned_to else None
        project = db.query(Project).filter(Project.id == task.project_id).first()
        items.append({
            "id": task.id,
            "title": task.title,
            "description": task.description,
            "status": task.status,
            "project_id": task.project_id,
            "assigned_to": task.assigned_to,
            "due_date": task.due_date,
            "created_at": task.created_at,
            "updated_at": task.updated_at,
            "assignee_name": assignee.name if assignee else None,
            "project_name": project.name if project else None
        })

    return {
        "items": items,
        "total": total,
        "page": page,
        "size": size
    }
