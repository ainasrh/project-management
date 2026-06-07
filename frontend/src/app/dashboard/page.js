"use client";

import { useEffect, useState } from "react";
import { getProjects, getTasks, getUsers, getCurrentUser } from "../lib/api";
import Link from "next/link";

export default function DashboardHome() {
  const [currentUser, setCurrentUser] = useState(null);
  const [projectCount, setProjectCount] = useState(0);
  const [taskCount, setTaskCount] = useState(0);
  const [userCount, setUserCount] = useState(0);
  const [todoTasksCount, setTodoTasksCount] = useState(0);
  const [inProgressCount, setInProgressCount] = useState(0);
  const [doneCount, setDoneCount] = useState(0);
  const [recentTasks, setRecentTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const user = getCurrentUser();
    setCurrentUser(user);

    const loadStats = async () => {
      try {
        // Fetch counts
        const projs = await getProjects(1, 1);
        const tasks = await getTasks(1, 100); // Fetch all to count status

        setProjectCount(projs.total || 0);
        setTaskCount(tasks.total || 0);

        if (user && user.role === "admin") {
          const usrs = await getUsers(1, 1);
          setUserCount(usrs.total || 0);
        } else {
          setUserCount("N/A");
        }

        // Count task statuses
        const allTasks = tasks.items || [];
        setTodoTasksCount(allTasks.filter((t) => t.status === "todo").length);
        setInProgressCount(allTasks.filter((t) => t.status === "in_progress").length);
        setDoneCount(allTasks.filter((t) => t.status === "done").length);

        // Get top 5 recent tasks
        setRecentTasks(allTasks.slice(0, 5));
      } catch (err) {
        console.error("Failed to load dashboard statistics", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadStats();
  }, []);

  if (isLoading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Welcome, {currentUser?.name || "User"}</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
            Here is a summary of your workspace activities
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-icon blue">
            <svg
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
              ></path>
            </svg>
          </div>
          <div className="stat-card-label">Total Projects</div>
          <div className="stat-card-value">{projectCount}</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon orange">
            <svg
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              ></path>
            </svg>
          </div>
          <div className="stat-card-label">Active Tasks</div>
          <div className="stat-card-value">{taskCount}</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon green">
            <svg
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              ></path>
            </svg>
          </div>
          <div className="stat-card-label">Team Members</div>
          <div className="stat-card-value">{userCount}</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "24px", alignItems: "start" }}>
        {/* Status Distribution */}
        <div className="card">
          <div className="card-header">
            <h2>Task Breakdown</h2>
          </div>
          <div className="card-body" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div>
              <div style={{ display: "flex", justifyContent: "between", fontSize: "14px", marginBottom: "6px" }}>
                <span>To Do</span>
                <span style={{ fontWeight: 600, marginLeft: "auto" }}>{todoTasksCount}</span>
              </div>
              <div style={{ background: "var(--border-light)", height: "8px", borderRadius: "4px", overflow: "hidden" }}>
                <div
                  style={{
                    background: "var(--text-secondary)",
                    width: `${taskCount ? (todoTasksCount / taskCount) * 100 : 0}%`,
                    height: "100%",
                  }}
                ></div>
              </div>
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "between", fontSize: "14px", marginBottom: "6px" }}>
                <span>In Progress</span>
                <span style={{ fontWeight: 600, marginLeft: "auto" }}>{inProgressCount}</span>
              </div>
              <div style={{ background: "var(--border-light)", height: "8px", borderRadius: "4px", overflow: "hidden" }}>
                <div
                  style={{
                    background: "var(--warning)",
                    width: `${taskCount ? (inProgressCount / taskCount) * 100 : 0}%`,
                    height: "100%",
                  }}
                ></div>
              </div>
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "between", fontSize: "14px", marginBottom: "6px" }}>
                <span>Done</span>
                <span style={{ fontWeight: 600, marginLeft: "auto" }}>{doneCount}</span>
              </div>
              <div style={{ background: "var(--border-light)", height: "8px", borderRadius: "4px", overflow: "hidden" }}>
                <div
                  style={{
                    background: "var(--success)",
                    width: `${taskCount ? (doneCount / taskCount) * 100 : 0}%`,
                    height: "100%",
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Tasks */}
        <div className="card">
          <div className="card-header">
            <h2>Recent Tasks</h2>
            <Link href="/dashboard/tasks" style={{ fontSize: "13px", color: "var(--primary)", fontWeight: 500 }}>
              View All Tasks &rarr;
            </Link>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {recentTasks.length === 0 ? (
              <div className="empty-state">
                <p>No tasks found. Create a project and task to get started!</p>
              </div>
            ) : (
              <div className="tasks-list-table">
                {recentTasks.map((task) => (
                  <div
                    key={task.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "16px 24px",
                      borderBottom: "1px solid var(--border-light)",
                    }}
                  >
                    <div>
                      <span style={{ fontWeight: 600, fontSize: "14px", display: "block" }}>{task.title}</span>
                      <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                        Project: <strong>{task.project_name}</strong> | Assignee:{" "}
                        <strong>{task.assignee_name || "Unassigned"}</strong>
                      </span>
                    </div>
                    <div>
                      <span className={`status-badge ${task.status}`}>{task.status.replace("_", " ")}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
