import { useState } from "react";
import ConfirmDialog from "./ConfirmDialog";
import { EditIcon, TrashIcon } from "./icons";

function formatDate(value) {
  if (!value) return null;
  const d = new Date(value + "T00:00:00");
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function isOverdue(value, completed) {
  if (!value || completed) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(value + "T00:00:00") < today;
}

const draftFrom = (task) => ({
  title: task.title,
  priority: task.priority,
  due_date: task.due_date || "",
});

export default function TaskItem({ task, onToggle, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(draftFrom(task));
  const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const startEdit = () => {
    setDraft(draftFrom(task));
    setEditing(true);
  };

  const cancelEdit = () => {
    setDraft(draftFrom(task));
    setEditing(false);
  };

  const saveEdit = async () => {
    const title = draft.title.trim();
    if (!title) return;
    setBusy(true);
    try {
      await onUpdate(task.id, {
        title,
        priority: draft.priority,
        due_date: draft.due_date || null,
      });
      setEditing(false);
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await onDelete(task.id);
      setConfirmOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  if (editing) {
    return (
      <li className="task-item editing">
        <div className="task-edit">
          <input
            autoFocus
            className="edit-input"
            value={draft.title}
            disabled={busy}
            placeholder="Task title"
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter") saveEdit();
              if (e.key === "Escape") cancelEdit();
            }}
          />
          <div className="task-edit-row">
            <select
              value={draft.priority}
              disabled={busy}
              onChange={(e) => setDraft({ ...draft, priority: e.target.value })}
              title="Priority"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <input
              type="date"
              value={draft.due_date}
              disabled={busy}
              onChange={(e) => setDraft({ ...draft, due_date: e.target.value })}
              title="Due date"
            />
          </div>
          <div className="task-edit-actions">
            <button
              className="btn-secondary"
              onClick={cancelEdit}
              disabled={busy}
            >
              Cancel
            </button>
            <button
              className="btn-primary"
              onClick={saveEdit}
              disabled={busy || !draft.title.trim()}
            >
              {busy ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      </li>
    );
  }

  return (
    <li className={`task-item ${task.completed ? "done" : ""}`}>
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task)}
        className="check"
      />

      <div className="task-body">
        <span
          className="task-title"
          onDoubleClick={startEdit}
          title="Double-click to edit"
        >
          {task.title}
        </span>

        <div className="task-meta">
          <span className={`priority-pill ${task.priority}`}>
            {task.priority}
          </span>
          {task.due_date && (
            <span
              className={`due ${
                isOverdue(task.due_date, task.completed) ? "overdue" : ""
              }`}
            >
              📅 {formatDate(task.due_date)}
            </span>
          )}
        </div>
      </div>

      <div className="task-actions">
        <button
          className="icon-btn"
          onClick={startEdit}
          title="Edit task"
          aria-label="Edit task"
        >
          <EditIcon className="action-icon" />
        </button>
        <button
          className="icon-btn danger"
          onClick={() => setConfirmOpen(true)}
          title="Delete task"
          aria-label="Delete task"
        >
          <TrashIcon className="action-icon" />
        </button>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete task"
        message={`Delete “${task.title}”? This can't be undone.`}
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </li>
  );
}
