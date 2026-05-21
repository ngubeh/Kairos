import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Header    from "./Header";
import TaskForm  from "./TaskForm";
import FilterBar from "./FilterBar";
import TaskList  from "./TaskList";

function authHeader() {
  const token = localStorage.getItem("kairos_token");
  return { Authorization: `Bearer ${token}` };
}

export default function Dashboard({ user, onLogout }) {
  const [tasks,       setTasks]       = useState([]);
  const [filter,      setFilter]      = useState("all");
  const [loading,     setLoading]     = useState(true);
  const [formVisible, setFormVisible] = useState(false);
  const [error,       setError]       = useState(null);

  const fetchTasks = useCallback(async () => {
    try {
      const { data } = await axios.get("/tasks", { headers: authHeader() });
      setTasks(data.data);
      setError(null);
    } catch {
      setError("Could not connect to Kairos server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleCreate = async (payload) => {
    const { data } = await axios.post("/tasks", payload, { headers: authHeader() });
    setTasks((prev) => [data.data, ...prev]);
    setFormVisible(false);
  };

  const handleToggle = async (id, completed) => {
    const { data } = await axios.patch(`/tasks/${id}`, { completed: !completed }, { headers: authHeader() });
    setTasks((prev) => prev.map((t) => (t.id === id ? data.data : t)));
  };

  const handleDelete = async (id) => {
    await axios.delete(`/tasks/${id}`, { headers: authHeader() });
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const filtered = tasks.filter((t) => {
    if (filter === "active")    return !t.completed;
    if (filter === "completed") return  t.completed;
    return true;
  });

  const completedCount = tasks.filter((t) => t.completed).length;
  const progress       = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div style={{ minHeight: "100vh", position: "relative", overflowX: "hidden" }}>
      <div style={{
        position: "fixed", inset: 0,
        backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E\")",
        pointerEvents: "none", opacity: 0.6, zIndex: 0,
      }} />

      <Header
        user={user}
        progress={progress}
        total={tasks.length}
        completed={completedCount}
        onAddClick={() => setFormVisible((v) => !v)}
        formVisible={formVisible}
        onLogout={onLogout}
      />

      {formVisible && (
        <TaskForm onSubmit={handleCreate} onCancel={() => setFormVisible(false)} />
      )}

      <main style={{ maxWidth: "780px", margin: "0 auto", padding: "0 24px 80px", position: "relative", zIndex: 1 }}>
        {error && (
          <div style={{ background: "#1a0808", border: "1px solid #c0392b", color: "#e07070", padding: "14px 20px", borderRadius: "6px", marginBottom: "24px", fontFamily: "Lato, sans-serif", fontSize: "14px" }}>
            {error}
          </div>
        )}
        <FilterBar filter={filter} onChange={setFilter} total={tasks.length} filtered={filtered.length} />
        {loading
          ? <div style={{ textAlign: "center", padding: "80px 0", color: "#8a6e2f", fontFamily: "Cinzel, serif", letterSpacing: "3px", fontSize: "14px", animation: "pulse 2s ease-in-out infinite" }}>Loading your moments…</div>
          : <TaskList tasks={filtered} onToggle={handleToggle} onDelete={handleDelete} />
        }
      </main>
    </div>
  );
}