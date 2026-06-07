const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

/**
 * Simple fetch wrapper that adds JWT token to requests.
 * Beginner-friendly — just a regular function, no complex patterns.
 */
async function apiRequest(endpoint, options = {}) {
  // Get token from localStorage
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  // Build headers
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  // Add auth token if available
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Make the request
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Handle 401 — redirect to login
  if (response.status === 401) {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    throw new Error("Unauthorized");
  }

  // Parse response
  const data = await response.json();

  // Throw error for non-OK responses
  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : JSON.stringify(data.detail)
    );
  }

  return data;
}

// ==================== AUTH ====================

export async function login(email, password) {
  const data = await apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  // Save token and user info
  localStorage.setItem("token", data.access_token);
  localStorage.setItem("user", JSON.stringify(data.user));
  return data;
}

export async function register(name, email, password, role = "developer") {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password, role }),
  });
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "/login";
}

export function getCurrentUser() {
  if (typeof window === "undefined") return null;
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
}

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

// ==================== USERS ====================

export async function getUsers(page = 1, size = 10) {
  return apiRequest(`/api/users?page=${page}&size=${size}`);
}

export async function createUser(userData) {
  return apiRequest("/api/users/", {
    method: "POST",
    body: JSON.stringify(userData),
  });
}

// ==================== PROJECTS ====================

export async function getProjects(page = 1, size = 10) {
  return apiRequest(`/api/projects?page=${page}&size=${size}`);
}

export async function createProject(projectData) {
  return apiRequest("/api/projects/", {
    method: "POST",
    body: JSON.stringify(projectData),
  });
}

export async function updateProject(projectId, projectData) {
  return apiRequest(`/api/projects/${projectId}`, {
    method: "PUT",
    body: JSON.stringify(projectData),
  });
}

export async function deleteProject(projectId) {
  return apiRequest(`/api/projects/${projectId}`, {
    method: "DELETE",
  });
}

// ==================== TASKS ====================

export async function getTasks(page = 1, size = 10, filters = {}) {
  let url = `/api/tasks?page=${page}&size=${size}`;
  if (filters.project_id) url += `&project_id=${filters.project_id}`;
  if (filters.status) url += `&status=${filters.status}`;
  if (filters.assigned_to) url += `&assigned_to=${filters.assigned_to}`;
  return apiRequest(url);
}

export async function createTask(taskData) {
  return apiRequest("/api/tasks/", {
    method: "POST",
    body: JSON.stringify(taskData),
  });
}

export async function assignTask(taskId, userId) {
  return apiRequest(`/api/tasks/${taskId}/assign`, {
    method: "PUT",
    body: JSON.stringify({ assigned_to: userId }),
  });
}

export async function updateTaskStatus(taskId, status) {
  return apiRequest(`/api/tasks/${taskId}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}
