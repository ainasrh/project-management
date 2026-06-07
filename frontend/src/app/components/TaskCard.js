"use client";

import { useState } from "react";
import { updateTaskStatus, assignTask } from "../lib/api";

export default function TaskCard({ task, users, currentUser, onStatusChange, onAssignChange }) {
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    setIsUpdatingStatus(true);
    try {
      await updateTaskStatus(task.id, newStatus);
      onStatusChange();
    } catch (err) {
      alert(err.message || "Failed to update status");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleAssignChange = async (e) => {
    const val = e.target.value;
    if (!val) return;
    const userId = parseInt(val, 10);
    setIsAssigning(true);
    try {
      await assignTask(task.id, userId);
      onAssignChange();
    } catch (err) {
      alert(err.message || "Failed to assign task");
    } finally {
      setIsAssigning(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "No due date";
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  };

  // Check if task is overdue
  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== "done";

  return (
    <div className="task-item">
      <div className="task-item-content">
        <h4>{task.title}</h4>
        <p className="project-card-desc" style={{ marginBottom: "8px" }}>
          {task.description || "No description provided."}
        </p>
        <div className="task-item-meta">
          <span>Project: <strong>{task.project_name}</strong></span>
          <span>Assignee: <strong>{task.assignee_name || "Unassigned"}</strong></span>
          <span style={{ color: isOverdue ? "var(--danger)" : "inherit" }}>
            Due: <strong>{formatDate(task.due_date)}</strong> {isOverdue && "(Overdue)"}
          </span>
        </div>
      </div>

      <div className="task-item-actions">
        <span className={`status-badge ${task.status}`}>{task.status.replace("_", " ")}</span>

        <div className="form-group" style={{ margin: 0 }}>
          <select
            value={task.status}
            onChange={handleStatusChange}
            disabled={isUpdatingStatus}
            style={{ padding: "6px 10px", fontSize: "12px", width: "auto" }}
          >
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>

        {currentUser?.role === "admin" && (
          <div className="form-group" style={{ margin: 0 }}>
            <select
              value={task.assigned_to || ""}
              onChange={handleAssignChange}
              disabled={isAssigning}
              style={{ padding: "6px 10px", fontSize: "12px", width: "auto" }}
            >
              <option value="" disabled>Assign user...</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.role})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );
}
