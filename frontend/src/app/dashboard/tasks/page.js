"use client";

import { useEffect, useState } from "react";
import { getTasks, getProjects, getUsers, getCurrentUser } from "../../lib/api";
import TaskCard from "../../components/TaskCard";
import CreateTaskModal from "../../components/CreateTaskModal";

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Pagination states
  const [page, setPage] = useState(1);
  const [size] = useState(8);
  const [total, setTotal] = useState(0);

  // Filter states
  const [selectedProject, setSelectedProject] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedUser, setSelectedUser] = useState("");

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchFiltersData = async (user) => {
    try {
      const projs = await getProjects(1, 100);
      setProjects(projs.items || []);

      if (user && user.role === "admin") {
        const usrList = await getUsers(1, 100);
        setUsers(usrList.items || []);
      }
    } catch (err) {
      console.error("Failed to load filters data", err);
    }
  };

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      const filters = {
        project_id: selectedProject ? parseInt(selectedProject, 10) : undefined,
        status: selectedStatus || undefined,
        assigned_to: selectedUser ? parseInt(selectedUser, 10) : undefined,
      };
      const data = await getTasks(page, size, filters);
      setTasks(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error("Failed to load tasks", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const user = getCurrentUser();
    setCurrentUser(user);
    fetchFiltersData(user);
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [page, selectedProject, selectedStatus, selectedUser]);

  // Reset page when filters change
  const handleProjectFilterChange = (e) => {
    setSelectedProject(e.target.value);
    setPage(1);
  };

  const handleStatusFilterChange = (e) => {
    setSelectedStatus(e.target.value);
    setPage(1);
  };

  const handleUserFilterChange = (e) => {
    setSelectedUser(e.target.value);
    setPage(1);
  };

  const totalPages = Math.ceil(total / size);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Tasks</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
            Assign and track project task status
          </p>
        </div>
        {currentUser?.role === "admin" && (
          <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
            <svg
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 4v16m8-8H4"
              ></path>
            </svg>
            Create Task
          </button>
        )}
      </div>

      <div className="card" style={{ marginBottom: "24px" }}>
        <div className="card-body" style={{ padding: "16px 24px" }}>
          <div className="task-filters">
            <select value={selectedProject} onChange={handleProjectFilterChange}>
              <option value="">All Projects</option>
              {projects.map((proj) => (
                <option key={proj.id} value={proj.id}>
                  {proj.name}
                </option>
              ))}
            </select>

            <select value={selectedStatus} onChange={handleStatusFilterChange}>
              <option value="">All Statuses</option>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>

            {currentUser?.role === "admin" && (
              <select value={selectedUser} onChange={handleUserFilterChange}>
                <option value="">All Assignees</option>
                {users.map((usr) => (
                  <option key={usr.id} value={usr.id}>
                    {usr.name} ({usr.role})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </div>

      {isLoading && tasks.length === 0 ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : tasks.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <svg
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              ></path>
            </svg>
            <h3>No tasks found</h3>
            <p>Try clearing filters or click "Create Task" to create a new task.</p>
          </div>
        </div>
      ) : (
        <>
          <div className="tasks-list">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                users={users}
                currentUser={currentUser}
                onStatusChange={fetchTasks}
                onAssignChange={fetchTasks}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
              >
                Previous
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      <CreateTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchTasks}
      />
    </div>
  );
}
