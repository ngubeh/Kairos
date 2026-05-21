import React from "react";

export default function Header({ user, progress, total, completed, onAddClick, formVisible, onLogout }) {
  return (
    <header style={s.header}>
      <div style={s.inner}>
        <div style={s.brand}>
          <div style={s.logo}>K</div>
          <div>
            <h1 style={s.title}>KAIROS</h1>
            <p style={s.tagline}>καιρός · The Right Moment</p>
          </div>
        </div>

        <div style={s.meta}>
          <span style={s.welcome}>Hi, <strong style={{ color: "#c9a84c" }}>{user.name}</strong></span>

          <div style={s.stats}>
            <span style={s.stat}><strong style={{ color: "#c9a84c" }}>{completed}</strong> done</span>
            <span style={{ color: "#2a2010" }}>·</span>
            <span style={s.stat}><strong style={{ color: "#c9a84c" }}>{total - completed}</strong> left</span>
          </div>

          <div style={s.progressWrap}>
            <div style={s.progressBar}>
              <div style={{ ...s.progressFill, width: `${progress}%` }} />
            </div>
            <span style={s.progressPct}>{progress}%</span>
          </div>

          <button style={formVisible ? { ...s.btn, ...s.btnCancel } : s.btn} onClick={onAddClick}>
            {formVisible ? "✕ Cancel" : "+ New Task"}
          </button>

          <button style={s.logoutBtn} onClick={onLogout}>Logout</button>
        </div>
      </div>
      <div style={s.rule} />
    </header>
  );
}

const s = {
  header: {
    position: "sticky", top: 0, zIndex: 100,
    background: "rgba(10, 9, 2, 0.92)",
    backdropFilter: "blur(16px)",
    WebkitBackdropFilter: "blur(16px)",
    paddingTop: "24px",
  },
  inner: {
    maxWidth: "780px", margin: "0 auto", padding: "0 24px 20px",
    display: "flex", alignItems: "center", justifyContent: "space-between",
    gap: "24px", flexWrap: "wrap",
  },
  brand: { display: "flex", alignItems: "center", gap: "16px" },
  logo: {
    width: "48px", height: "48px", borderRadius: "50%",
    background: "linear-gradient(135deg, #c9a84c, #f0c040)",
    color: "#0a0902", fontFamily: "Cinzel, serif", fontSize: "22px",
    fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center",
    boxShadow: "0 0 24px rgba(201,168,76,0.3)", flexShrink: 0,
  },
  title: { fontFamily: "Cinzel, serif", fontSize: "26px", fontWeight: 700, letterSpacing: "8px", color: "#f0c040", lineHeight: 1 },
  tagline: { fontFamily: "Lato, sans-serif", fontSize: "11px", color: "#4a3a2a", letterSpacing: "2px", marginTop: "4px" },
  meta: { display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" },
  welcome: { fontFamily: "Lato, sans-serif", fontSize: "13px", color: "#8a7a5a" },
  stats: { fontFamily: "Lato, sans-serif", fontSize: "13px", color: "#8a7a5a", display: "flex", alignItems: "center", gap: "8px" },
  stat: {},
  progressWrap: { display: "flex", alignItems: "center", gap: "10px" },
  progressBar: { width: "100px", height: "3px", background: "#2a2010", borderRadius: "2px", overflow: "hidden" },
  progressFill: { height: "100%", background: "linear-gradient(90deg, #8a6e2f, #f0c040)", borderRadius: "2px", transition: "width 0.6s cubic-bezier(0.4,0,0.2,1)" },
  progressPct: { fontFamily: "Lato, sans-serif", fontSize: "12px", color: "#8a6e2f", minWidth: "32px" },
  btn: {
    fontFamily: "Cinzel, serif", fontSize: "12px", letterSpacing: "2px",
    padding: "10px 20px", background: "transparent", border: "1px solid #c9a84c",
    color: "#c9a84c", borderRadius: "4px", cursor: "pointer", whiteSpace: "nowrap",
    transition: "all 0.2s",
  },
  btnCancel: { borderColor: "#4a3a2a", color: "#8a7a5a" },
  logoutBtn: {
    fontFamily: "Lato, sans-serif", fontSize: "12px", letterSpacing: "1px",
    padding: "10px 16px", background: "transparent", border: "1px solid #2a2010",
    color: "#4a3a2a", borderRadius: "4px", cursor: "pointer", transition: "all 0.2s",
  },
  rule: { height: "1px", background: "linear-gradient(90deg, transparent, #2a2010 30%, #2a2010 70%, transparent)" },
};