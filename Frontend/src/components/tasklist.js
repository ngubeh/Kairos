import React, { useState } from "react";

function formatDate(str) {
  if (!str) return null;
  return new Date(str).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function TaskItem({ task, onToggle, onDelete, index }) {
  const [deleting, setDeleting] = useState(false);
  const overdue = task.due_date && !task.completed && new Date(task.due_date) < new Date();

  const handleDelete = async () => {
    setDeleting(true);
    try { await onDelete(task.id); }
    catch { setDeleting(false); }
  };

  const priorityColors = {
    high:   { bg: "rgba(192,57,43,0.15)",  color: "#e07070", border: "rgba(192,57,43,0.4)" },
    medium: { bg: "rgba(201,168,76,0.1)",  color: "#c9a84c", border: "#4a3a1a" },
    low:    { bg: "rgba(39,174,96,0.1)",   color: "#6fcf97", border: "rgba(39,174,96,0.3)" },
  };
  const pc = priorityColors[task.priority];

  return (
    <li style={{
      ...s.task,
      opacity: task.completed ? 0.45 : 1,
      borderColor: overdue ? "rgba(192,57,43,0.3)" : "#2a2010",
      animationDelay: `${index * 60}ms`,
    }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "3px", background: task.completed ? "#27ae60" : overdue ? "#c0392b" : "#4a3a1a", borderRadius: "8px 0 0 8px" }} />

      <button
        style={{ ...s.check, ...(task.completed ? s.checkDone : {}) }}
        onClick={() => onToggle(task.id, task.completed)}
      >
        {task.completed && <span style={{ fontSize: "11px", color: "#0a0902", fontWeight: 900 }}>✓</span>}
      </button>

      <div style={s.content}>
        <div style={s.top}>
          <span style={{ ...s.title, ...(task.completed ? s.titleDone : {}) }}>{task.title}</span>
          <span style={{ ...s.badge, background: pc.bg, color: pc.color, border: `1px solid ${pc.border}` }}>
            {task.priority.toUpperCase()}
          </span>
        </div>
        {task.description && <p style={s.desc}>{task.description}</p>}
        <div style={s.meta}>
          {task.due_date    && <span style={{ ...s.metaItem, ...(overdue ? { color: "#c07070" } : {}) }}>📅 {formatDate(task.due_date)}{overdue ? " · Overdue" : ""}</span>}
          {task.reminder_at && <span style={s.metaItem}>⏰ {formatDate(task.reminder_at)}</span>}
        </div>
      </div>

      <button style={s.deleteBtn} onClick={handleDelete} disabled={deleting}>
        {deleting ? "…" : "✕"}
      </button>
    </li>
  );
}

export default function TaskList({ tasks, onToggle, onDelete }) {
  if (!tasks.length) {
    return (
      <div style={s.empty}>
        <div style={{ fontSize: "36px", color: "#2a2010", marginBottom: "20px", animation: "pulse 3s ease-in-out infinite" }}>◎</div>
        <p style={{ fontFamily: "Cinzel, serif", fontSize: "22px", color: "#8a7a5a", letterSpacing: "2px", marginBottom: "8px" }}>No tasks here.</p>
        <span style={{ fontFamily: "Lato, sans-serif", fontSize: "13px", color: "#4a3a2a", letterSpacing: "2px" }}>Your moment awaits.</span>
      </div>
    );
  }

  return (
    <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px", padding: "16px 0" }}>
      {tasks.map((task, i) => (
        <TaskItem key={task.id} task={task} onToggle={onToggle} onDelete={onDelete} index={i} />
      ))}
    </ul>
  );
}

const s = {
  task: { display: "flex", alignItems: "flex-start", gap: "16px", background: "#1a1608", border: "1px solid #2a2010", borderRadius: "6px", padding: "18px 20px", position: "relative", overflow: "hidden", animation: "fadeUp 0.4s ease both", transition: "border-color 0.2s" },
  check: { width: "22px", height: "22px", borderRadius: "50%", border: "1.5px solid #2a2010", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "2px", transition: "all 0.2s" },
  checkDone: { background: "linear-gradient(135deg, #c9a84c, #f0c040)", border: "none" },
  content: { flex: 1, minWidth: 0 },
  top: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", marginBottom: "6px" },
  title: { fontFamily: "Cormorant Garamond, serif", fontSize: "17px", color: "#e8d5a3", fontWeight: 600, letterSpacing: "0.3px", lineHeight: 1.3 },
  titleDone: { textDecoration: "line-through", color: "#4a3a2a" },
  badge: { fontFamily: "Lato, sans-serif", fontSize: "10px", fontWeight: 700, letterSpacing: "1.5px", padding: "3px 10px", borderRadius: "20px", flexShrink: 0 },
  desc: { fontFamily: "Cormorant Garamond, serif", fontSize: "14px", color: "#8a7a5a", lineHeight: 1.5, marginBottom: "10px" },
  meta: { display: "flex", flexWrap: "wrap", gap: "12px" },
  metaItem: { fontFamily: "Lato, sans-serif", fontSize: "11px", color: "#4a3a2a", letterSpacing: "0.5px" },
  deleteBtn: { background: "transparent", border: "none", color: "#4a3a2a", fontSize: "14px", cursor: "pointer", padding: "4px 6px", borderRadius: "4px", flexShrink: 0, transition: "all 0.2s", lineHeight: 1 },
  empty: { textAlign: "center", padding: "100px 0 60px", animation: "fadeIn 0.6s ease" },
};