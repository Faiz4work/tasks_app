import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import TaskForm from "./TaskForm";
import TaskItem from "./TaskItem";

export default function TasksPage({ onAuthError }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Filters
  const [statusFilter, setStatusFilter] = useState("all"); // all | active | completed
  const [priorityFilter, setPriorityFilter] = useState("");
  const [search, setSearch] = useState("");

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (statusFilter !== "all") params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      if (search.trim()) params.search = search.trim();
      const data = await api.listTasks(params);
      setTasks(data);
    } catch (err) {
      // A stale/invalid token surfaces as 401 -> log the user out.
      if (/401|credentials|token/i.test(err.message)) {
        onAuthError();
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, search, onAuthError]);

  // Debounce reloads when filters/search change.
  useEffect(() => {
    const t = setTimeout(loadTasks, 250);
    return () => clearTimeout(t);
  }, [loadTasks]);

  const handleCreate = async (task) => {
    const created = await api.createTask(task);
    setTasks((prev) => [created, ...prev]);
    loadTasks();
  };

  const handleToggle = async (task) => {
    const updated = await api.updateTask(task.id, {
      completed: !task.completed,
    });
    setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
    loadTasks();
  };

  const handleUpdate = async (id, patch) => {
    const updated = await api.updateTask(id, patch);
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    // Edits may change priority/due date — reload to respect active filters.
    loadTasks();
  };

  const handleDelete = async (id) => {
    await api.deleteTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const remaining = tasks.filter((t) => !t.completed).length;

  return (
    <div className="page-content">
      <div className="page-header">
        <h2 className="page-title">Tasks</h2>
        <span className="muted">{remaining} active</span>
      </div>

      <TaskForm onCreate={handleCreate} />

      <div className="filters">
        <input
          type="search"
          placeholder="Search tasks…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search"
        />
        <div className="segmented">
          {["all", "active", "completed"].map((s) => (
            <button
              key={s}
              className={statusFilter === s ? "active" : ""}
              onClick={() => setStatusFilter(s)}
            >
              {s[0].toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
        >
          <option value="">All priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      {error && <div className="error">{error}</div>}

      {loading && tasks.length === 0 ? (
        <p className="muted center-text">Loading…</p>
      ) : tasks.length === 0 ? (
        <p className="muted center-text">
          No tasks yet. Add your first one above. 🎉
        </p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={handleToggle}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
