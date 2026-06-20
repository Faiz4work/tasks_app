// Thin wrapper around fetch that attaches the auth token and base path.
// All requests are same-origin in production (Vercel) and proxied in dev.

const TOKEN_KEY = "tasks_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Token ${token}`;
  }

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      data.detail ||
      Object.values(data).flat().join(" ") ||
      `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}

export const api = {
  register: (username, password) =>
    request("/auth/register/", {
      method: "POST",
      body: { username, password },
      auth: false,
    }),
  login: (username, password) =>
    request("/auth/login/", {
      method: "POST",
      body: { username, password },
      auth: false,
    }),
  listTasks: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v)
    ).toString();
    return request(`/tasks/${qs ? `?${qs}` : ""}`);
  },
  createTask: (task) =>
    request("/tasks/", { method: "POST", body: task }),
  updateTask: (id, task) =>
    request(`/tasks/${id}/`, { method: "PATCH", body: task }),
  deleteTask: (id) =>
    request(`/tasks/${id}/`, { method: "DELETE" }),
};
