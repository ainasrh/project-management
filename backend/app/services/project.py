from app.pagination import get_pagination
from sqlalchemy.orm import Session
from sqlalchemy import func
from fastapi import HTTPException, status,Depends
from app.models.project import Project
from app.models.task import Task
from app.models.user import User
from app.schemas.project import ProjectCreate, ProjectUpdate


def create_project(db: Session, project_data: ProjectCreate, user_id: int) -> dict:
    """Create a new project."""
    new_project = Project(
        name=project_data.name,
        description=project_data.description,
        created_by=user_id
    )
    db.add(new_project)
    db.commit()
    db.refresh(new_project)

    # Get creator name
    creator = db.query(User).filter(User.id == user_id).first()

    return {
        "id": new_project.id,
        "name": new_project.name,
        "description": new_project.description,
        "created_by": new_project.created_by,
        "created_at": new_project.created_at,
        "updated_at": new_project.updated_at,
        "creator_name": creator.name if creator else None,
        "task_count": 0
    }


def get_projects(db: Session, current_user: User, page: int = 1, size: int = 10) -> dict:
    """Get paginated list of projects with task count."""
    offset = (page - 1) * size

    query = db.query(Project)
    if current_user.role.value == "developer":
        query = query.join(Task).filter(Task.assigned_to == current_user.id).distinct()

    # Get total count
    total = query.count()

    # Get projects with creator info
    projects = query.offset(offset).limit(size).all()

    # Build response with extra info
    items = []
    for project in projects:
        task_count = db.query(func.count(Task.id)).filter(Task.project_id == project.id).scalar()
        creator = db.query(User).filter(User.id == project.created_by).first()
        items.append({
            "id": project.id,
            "name": project.name,
            "description": project.description,
            "created_by": project.created_by,
            "created_at": project.created_at,
            "updated_at": project.updated_at,
            "creator_name": creator.name if creator else None,
            "task_count": task_count
        })

    return {
        "items": items,
        "total": total,
        "page": page,
        "size": size
    }


def get_project_by_id(db: Session, project_id: int) -> Project:
    """Get a single project by ID."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    return project


def update_project(db: Session, project_id: int, project_data: ProjectUpdate, current_user: User) -> dict:
    """Update an existing project."""
    project = get_project_by_id(db, project_id)

    # Only admin or project creator can update
    if current_user.role.value != "admin" and project.created_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this project"
        )

    # Update fields if provided
    if project_data.name is not None:
        project.name = project_data.name
    if project_data.description is not None:
        project.description = project_data.description

    db.commit()
    db.refresh(project)

    task_count = db.query(func.count(Task.id)).filter(Task.project_id == project.id).scalar()
    creator = db.query(User).filter(User.id == project.created_by).first()

    return {
        "id": project.id,
        "name": project.name,
        "description": project.description,
        "created_by": project.created_by,
        "created_at": project.created_at,
        "updated_at": project.updated_at,
        "creator_name": creator.name if creator else None,
        "task_count": task_count
    }


def delete_project(db: Session, project_id: int, current_user: User) -> dict:
    """Delete a project (admin only)."""
    if current_user.role.value != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can delete projects"
        )

    project = get_project_by_id(db, project_id)
    db.delete(project)
    db.commit()

    return {"message": "Project deleted successfully"}
