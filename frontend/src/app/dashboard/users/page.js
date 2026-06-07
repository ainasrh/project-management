"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUsers, getCurrentUser } from "../../lib/api";
import CreateUserModal from "../../components/CreateUserModal";

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [page, setPage] = useState(1);
  const [size] = useState(10);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const data = await getUsers(page, size);
      setUsers(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error("Failed to fetch users", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const user = getCurrentUser();
    setCurrentUser(user);
    if (user && user.role === "admin") {
      fetchUsers();
    } else if (user) {
      setIsLoading(false);
    }
  }, [page]);

  const handleCreateSuccess = () => {
    fetchUsers();
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  // If user is logged in but is not an admin, show Access Denied
  if (currentUser && currentUser.role !== "admin") {
    return (
      <div className="card" style={{ maxWidth: "600px", margin: "40px auto", padding: "40px", textAlign: "center" }}>
        <div style={{ color: "var(--danger)", marginBottom: "20px" }}>
          <svg
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            width="64"
            height="64"
            style={{ margin: "0 auto" }}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            ></path>
          </svg>
        </div>
        <h2 style={{ fontSize: "22px", fontWeight: "700", marginBottom: "12px", color: "var(--text)" }}>
          Access Denied
        </h2>
        <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
          You do not have the required permissions to access this page. Admin role is required.
        </p>
        <button className="btn btn-primary" onClick={() => router.push("/dashboard")}>
          Return to Dashboard
        </button>
      </div>
    );
  }

  if (isLoading && users.length === 0) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  const totalPages = Math.ceil(total / size);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>User Management</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
            Add, search and manage company team members
          </p>
        </div>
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
              d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
            ></path>
          </svg>
          Create User
        </button>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          {users.length === 0 ? (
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
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                ></path>
              </svg>
              <h3>No users found</h3>
              <p>Click "Create User" to add team members.</p>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border)", background: "var(--bg)" }}>
                    <th style={{ padding: "16px 24px", fontSize: "13px", fontWeight: "600", color: "var(--text-secondary)" }}>Team Member</th>
                    <th style={{ padding: "16px 24px", fontSize: "13px", fontWeight: "600", color: "var(--text-secondary)" }}>Email Address</th>
                    <th style={{ padding: "16px 24px", fontSize: "13px", fontWeight: "600", color: "var(--text-secondary)" }}>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} style={{ borderBottom: "1px solid var(--border-light)" }}>
                      <td style={{ padding: "16px 24px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          <div
                            style={{
                              width: "36px",
                              height: "36px",
                              borderRadius: "50%",
                              background: user.role === "admin" ? "var(--primary)" : "var(--secondary)",
                              color: "white",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "13px",
                              fontWeight: "600"
                            }}
                          >
                            {getInitials(user.name)}
                          </div>
                          <div>
                            <span style={{ display: "block", fontWeight: "600", fontSize: "14px", color: "var(--text)" }}>{user.name}</span>
                            <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>ID: {user.id}</span>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: "16px 24px", fontSize: "14px", color: "var(--text)" }}>
                        {user.email}
                      </td>
                      <td style={{ padding: "16px 24px" }}>
                        <span
                          className={`status-badge ${user.role === "admin" ? "done" : "todo"}`}
                          style={{
                            background: user.role === "admin" ? "var(--success-light)" : "var(--primary-light)",
                            color: user.role === "admin" ? "var(--success)" : "var(--primary)"
                          }}
                        >
                          {user.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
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

      <CreateUserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleCreateSuccess}
      />
    </div>
  );
}
