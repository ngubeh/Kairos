import React from "react";

const FILTERS = ["all", "active", "completed"];

export default function FilterBar({ filter, onChange, total, filtered }) {
  return (
    <div style={s.bar}>
      <div style={s.tabs}>
        {FILTERS.map((f) => (
          <button
            key={f}
            style={filter === f ? { ...s.tab, ...s.activeTab } : s.tab}
            onClick={() => onChange(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>
      <span style={s.count}>{filtered} of {total} task{total !== 1 ? "s" : ""}</span>
    </div>
  );
}

const s = {
  bar: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "28px 0 16px", borderBottom: "1px solid #2a2010", marginBottom: "8px" },
  tabs: { display: "flex", gap: "4px", background: "#1a1608", border: "1px solid #2a2010", borderRadius: "6px", padding: "4px" },
  tab: { fontFamily: "Cinzel, serif", fontSize: "12px", letterSpacing: "2px", padding: "7px 18px", border: "none", background: "transparent", color: "#8a7a5a", borderRadius: "4px", cursor: "pointer", transition: "all 0.2s" },
  activeTab: { background: "#2a2010", color: "#f0c040" },
  count: { fontFamily: "Lato, sans-serif", fontSize: "12px", color: "#4a3a2a", letterSpacing: "1px" },
};