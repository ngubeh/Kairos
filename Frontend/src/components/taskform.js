import React, { useState } from "react";

const EMPTY = { title: "", description: "", priority: "medium", due_date: "", reminder_at: "" };

export default function TaskForm({ onSubmit, onCancel }) {
  const [form,   setForm]   = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy,   setBusy]   = useState(false);

  const set = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setBusy(true);
    try {
      await onSubmit({
        ...form,
        due_date:    form.due_date    || null,
        reminder_at: form.reminder_at || null,
      });
      setForm(EMPTY);
      setErrors({});
    } catch {
      setErrors({ submit: "Failed to create task. Is the backend running?" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={s.overlay}>
      <div style={s.card}>
        <div style={s.cardHeader}>
          <span style={s.cardLabel}>NEW TASK</span>
          <div style={s.cardLine} />
        </div>

        <form onSubmit={handleSubmit} style={s.form}>
          <div style={s.group}>
            <label style={s.label}>TITLE *</label>
            <input style={errors.title ? { ...s.input, borderColor: "#c0392b" } : s.input} type="text" placeholder="What needs to be done?" value={form.title} onChange={set("title")} />
            {errors.title && <span style={s.err}>{errors.title}</span>}
          </div>

          <div style={s.group}>
            <label style={s.label}>DESCRIPTION</label>
            <textarea style={{ ...s.input, resize: "vertical", minHeight: "80px" }} placeholder="Add details… (optional)" value={form.description} onChange={set("description")} rows={3} />
          </div>

          <div style={s.row}>
            <div style={s.group}>
              <label style={s.label}>PRIORITY</label>
              <select style={{ ...s.input, cursor: "pointer" }} value={form.priority} onChange={set("priority")}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div style={s.group}>
              <label style={s.label}>DUE DATE</label>
              <input style={s.input} type="date" value={form.due_date} onChange={set("due_date")} />
            </div>
          </div>

          <div style={s.group}>
            <label style={s.label}>REMIND ME AT</label>
            <input style={s.input} type="datetime-local" value={form.reminder_at} onChange={set("reminder_at")} />
            <span style={s.hint}>Reminder will be sent to your registered email</span>
          </div>

          {errors.submit && <div style={s.submitErr}>{errors.submit}</div>}

          <div style={s.actions}>
            <button type="button" style={s.cancelBtn} onClick={onCancel}>Cancel</button>
            <button type="submit" style={busy ? { ...s.submitBtn, opacity: 0.6 } : s.submitBtn} disabled={busy}>
              {busy ? "Creating…" : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const s = {
  overlay: { maxWidth: "780px", margin: "0 auto", padding: "24px 24px 0", position: "relative", zIndex: 10, animation: "fadeUp 0.3s ease" },
  card: { background: "#1a1608", border: "1px solid #2a2010", borderRadius: "8px", padding: "28px 32px 32px", boxShadow: "0 8px 48px rgba(0,0,0,0.6)" },
  cardHeader: { display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" },
  cardLabel: { fontFamily: "Cinzel, serif", fontSize: "11px", letterSpacing: "4px", color: "#8a6e2f", whiteSpace: "nowrap" },
  cardLine: { flex: 1, height: "1px", background: "#2a2010" },
  form: { display: "flex", flexDirection: "column", gap: "18px" },
  row: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "18px" },
  group: { display: "flex", flexDirection: "column", gap: "6px" },
  label: { fontFamily: "Lato, sans-serif", fontSize: "11px", letterSpacing: "2px", color: "#8a7a5a" },
  input: { background: "#121008", border: "1px solid #2a2010", borderRadius: "4px", color: "#e8d5a3", fontFamily: "Cormorant Garamond, serif", fontSize: "15px", padding: "10px 14px", outline: "none", width: "100%", transition: "border-color 0.2s" },
  hint: { fontFamily: "Lato, sans-serif", fontSize: "11px", color: "#4a3a2a", letterSpacing: "0.5px" },
  err: { fontFamily: "Lato, sans-serif", fontSize: "12px", color: "#e07070" },
  submitErr: { background: "#1a0808", border: "1px solid #c0392b", color: "#e07070", padding: "10px 14px", borderRadius: "4px", fontFamily: "Lato, sans-serif", fontSize: "13px" },
  actions: { display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "4px" },
  cancelBtn: { fontFamily: "Cinzel, serif", fontSize: "12px", letterSpacing: "2px", padding: "11px 24px", borderRadius: "4px", border: "1px solid #2a2010", background: "transparent", color: "#8a7a5a", cursor: "pointer" },
  submitBtn: { fontFamily: "Cinzel, serif", fontSize: "12px", letterSpacing: "2px", padding: "11px 28px", borderRadius: "4px", border: "none", background: "linear-gradient(135deg, #c9a84c, #f0c040)", color: "#0a0902", fontWeight: 700, cursor: "pointer" },
};