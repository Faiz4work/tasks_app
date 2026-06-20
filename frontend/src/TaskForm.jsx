import { useState } from "react";

const EMPTY = { title: "", priority: "medium", due_date: "" };

export default function TaskForm({ onCreate }) {
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      await onCreate({
        title: form.title.trim(),
        priority: form.priority,
        due_date: form.due_date || null,
      });
      setForm(EMPTY);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="task-form" onSubmit={submit}>
      <input
        type="text"
        placeholder="What needs doing?"
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
        className="task-input"
      />
      <select
        value={form.priority}
        onChange={(e) => setForm({ ...form, priority: e.target.value })}
        title="Priority"
      >
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>
      <input
        type="date"
        value={form.due_date}
        onChange={(e) => setForm({ ...form, due_date: e.target.value })}
        title="Due date"
      />
      <button type="submit" disabled={submitting || !form.title.trim()}>
        Add
      </button>
      {error && <div className="error full">{error}</div>}
    </form>
  );
}
