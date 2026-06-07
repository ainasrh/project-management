"use client";

import { deleteProject } from "../lib/api";

export default function ProjectCard({ project, currentUser, onDeleteSuccess, onUpdateClick }) {
  const handleDelete = async () => {
    if (confirm(`Are you sure you want to delete project "${project.name}"? All associated tasks will be deleted.`)) {
      try {
        await deleteProject(project.id);
        onDeleteSuccess();
      } catch (err) {
        alert(err.message || "Failed to delete project");
      }
    }
  };

  const isAdmin = currentUser?.role === "admin";
  const isCreator = project.created_by === currentUser?.id;

  return (
    <div className="project-card">
      <div className="project-card-header">
        <h3>{project.name}</h3>
        <span className="task-count-badge">
          {project.task_count || 0} {project.task_count === 1 ? "task" : "tasks"}
        </span>
      </div>
      <p className="project-card-desc">
        {project.description || "No description provided."}
      </p>
      <div className="project-card-footer">
        <div>
          <span>Created by <strong>{project.creator_name || "Unknown"}</strong></span>
        </div>
        
        {(isAdmin || isCreator) && (
          <div className="project-card-actions">
            <button
              onClick={() => onUpdateClick(project)}
              className="btn btn-outline btn-sm"
              title="Edit Project"
            >
              Edit
            </button>
            {isAdmin && (
              <button
                onClick={handleDelete}
                className="btn btn-danger btn-sm"
                title="Delete Project"
              >
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
